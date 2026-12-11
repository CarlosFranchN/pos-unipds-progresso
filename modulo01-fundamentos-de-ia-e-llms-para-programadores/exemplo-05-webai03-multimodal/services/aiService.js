export class AIService {
    constructor() {
        this.session = null;
        this.abortController = null;
    }

    // aiService.js
async checkRequirements(onProgress = null) {
    const errors = [];

    if (!('LanguageModel' in self)) {
        errors.push("⚠️ As APIs nativas de IA não estão ativas neste navegador.");
        return errors;
    }

    const availability = await LanguageModel.availability({
        expectedOutputs: [{ type: "text", languages: ["en"] }]
    });

    console.log('Language Model Availability:', availability);

    if (availability === 'available') {
        return null; // Já está baixado e pronto
    }

    if (availability === 'downloadable' || availability === 'downloading') {
        try {
            console.log('Iniciando download do modelo...');
            const session = await LanguageModel.create({
                expectedOutputs: [{ type: "text", languages: ["en"] }],
                monitor(m) {
                    m.addEventListener('downloadprogress', (e) => {
                        const percent = e.total > 0 ? ((e.loaded / e.total) * 100).toFixed(0) : 0;
                        console.log(`Baixando modelo: ${percent}%`);
                        if (typeof onProgress === 'function') {
                            onProgress(percent);
                        }
                    });
                }
            });

            // Faz uma inferência rápida para aquecer o modelo na memória
            await session.prompt('ready');
            session.destroy();
            return null; // Concluído com sucesso
        } catch (error) {
            console.error('Erro durante o download do modelo:', error);
            errors.push(`⚠️ Falha ao baixar o modelo: ${error.message}`);
        }
    } else {
        errors.push("⚠️ O seu dispositivo não suporta o modelo de IA local (status: " + availability + ").");
    }

    return errors.length > 0 ? errors : null;
}

    async getParams() {
        try {
            if (typeof LanguageModel.capabilities === 'function') {
                const caps = await LanguageModel.capabilities();
                console.log('Language Model Capabilities:', caps);
                return {
                    defaultTemperature: caps.defaultTemperature ?? 1.0,
                    maxTemperature: caps.maxTemperature ?? 2.0,
                    defaultTopK: caps.defaultTopK ?? 3,
                    maxTopK: caps.maxTopK ?? 8,
                };
            }

            // @ts-ignore
            if (window.ai?.languageModel?.capabilities) {
                // @ts-ignore
                const caps = await window.ai.languageModel.capabilities();
                return {
                    defaultTemperature: caps.defaultTemperature ?? 1.0,
                    maxTemperature: caps.maxTemperature ?? 2.0,
                    defaultTopK: caps.defaultTopK ?? 3,
                    maxTopK: caps.maxTopK ?? 8,
                };
            }
        } catch (error) {
            console.warn('Não foi possível obter capabilities da API nativa, usando padrões:', error);
        }

        return {
            defaultTemperature: 1.0,
            maxTemperature: 2.0,
            defaultTopK: 3,
            maxTopK: 8,
        };
    }

    async* createSession(question, temperature, topK, file = null) {
        this.abortController?.abort();
        this.abortController = new AbortController();

        // 1. Destrói sessão anterior caso exista
        if (this.session) {
            try {
                this.session.destroy();
            } catch (e) {
                console.warn('Erro ao limpar sessão anterior:', e);
            }
            this.session = null;
        }

        // 2. Define os tipos de entrada esperados (texto e imagem se houver arquivo)
        const expectedInputs = [{ type: "text" }];
        if (file && file.type.startsWith('image/')) {
            expectedInputs.push({ type: "image" });
        }

        const options = {
            expectedInputs: expectedInputs,
            expectedOutputs: [{ type: "text", languages: ["en"] }],
            temperature: Number(temperature) || 1.0,
            topK: Number(topK) || 3
        };

        try {
            this.session = await LanguageModel.create(options);
        } catch (error) {
            console.warn('Falha com opções completas, tentando configuração direta:', error);
            this.session = await LanguageModel.create({
                expectedInputs: expectedInputs,
                expectedOutputs: [{ type: "text", languages: ["en"] }]
            });
        }

        // 3. Monta o prompt combinando texto e a imagem (se fornecida)
        let promptPayload;

        if (file && file.type.startsWith('image/')) {
            // No padrão multimodal da Prompt API, passamos uma lista de partes de conteúdo
            promptPayload = [
                { role: 'user', content: [
                    { type: 'text', value: question },
                    { type: 'image', value: file } // file já é uma instância de File/Blob
                ]}
            ];
        } else {
            promptPayload = question;
        }

        // Fallback: em algumas compilações do Chrome, o formato plano [question, file] é aceito
        let responseStream;
        try {
            responseStream = await this.session.promptStreaming(promptPayload, {
                signal: this.abortController.signal,
            });
        } catch (streamError) {
            if (file && file.type.startsWith('image/')) {
                console.warn('Tentando formato plano para imagem:', streamError);
                // Alternativa aceita em builds experimentais: array simples [string, File/Blob]
                responseStream = await this.session.promptStreaming([question, file], {
                    signal: this.abortController.signal,
                });
            } else {
                throw streamError;
            }
        }

        // 4. Emite os chunks
        for await (const chunk of responseStream) {
            if (this.abortController.signal.aborted) {
                break;
            }
            yield chunk;
        }
    }

    abort() {
        this.abortController?.abort();
    }

    isAborted() {
        return this.abortController?.signal.aborted;
    }
}