import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerationParams, AdTemplate, AdVariation, LogoStyle, ProPhotoStyle } from '../types';

const getAi = () => {
    if (!process.env.API_KEY) {
        // Esta mensagem de erro é criada para ser capturada pelo manipulador de erros existente no App.tsx
        throw new Error("API key not valid. Verifique se a chave está configurada corretamente no ambiente.");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const fileToGenerativePart = (base64Data: string) => {
    const match = base64Data.match(/^data:(.+);base64,(.+)$/);
    if (!match) {
        throw new Error('Invalid base64 string');
    }
    const mimeType = match[1];
    const data = match[2];
    return {
        inlineData: {
            mimeType,
            data
        },
    };
};

// Use prompt engineering for models that don't support native aspect ratio
const getAspectRatioInstructions = (aspectRatio?: string): string => {
    const baseInstruction = "The final output must be a square image (1:1 aspect ratio)."

    if (!aspectRatio || aspectRatio === '1:1') {
        return baseInstruction;
    }

    let compositionInstruction = '';
    switch (aspectRatio) {
        case '9:16':
            compositionInstruction = 'However, you MUST compose the scene to simulate a 9:16 (vertical) aspect ratio. The main subject must be centered, and you must creatively extend the background or add harmonious empty space vertically (at the top and bottom) to fill the square canvas. The result must *feel* like a tall story/reels image.';
            break;
        case '16:9':
            compositionInstruction = 'However, you MUST compose the scene to simulate a 16:9 (widescreen) aspect ratio. The main subject must be centered, and you must creatively extend the background or add harmonious empty space horizontally (on the left and right) to fill the square canvas. The result must *feel* like a wide cinematic image.';
            break;
        case '4:5':
            compositionInstruction = 'However, you MUST compose the scene to simulate a 4:5 (portrait) aspect ratio. The main subject must be centered, and you must add some vertical space (at the top and bottom) with an extended background to fill the square canvas. The result must *feel* like a tall Instagram portrait post.';
            break;
        default:
            return baseInstruction;
    }
    return `**ASPECT RATIO (CRITICAL):** ${baseInstruction} ${compositionInstruction}`;
};

// Use native aspect ratio for Imagen models
const mapAspectRatioForImagen = (aspectRatio?: string): '1:1' | '9:16' | '16:9' | '4:3' | '3:4' => {
    switch (aspectRatio) {
        case '9:16':
            return '9:16';
        case '16:9':
            return '16:9';
        case '4:5':
            return '3:4'; // Imagen supports 3:4, which is the closest to 4:5
        case '1:1':
        default:
            return '1:1';
    }
};

const generateMockupVariations = async (base64Image: string, prompt: string, mockupTarget?: string, aspectRatio?: string): Promise<string[]> => {
    const variationPrompts = [
        "Create a clean, studio-lit mockup with the product facing directly towards the camera.",
        "Generate a mockup with the product at a slight 3/4 angle, using soft, natural lighting to create depth.",
        "Produce a lifestyle mockup with the product in a relevant, subtly blurred background. Use a shallow depth of field."
    ];

    const promises = variationPrompts.map(async (variationInstruction) => {
        try {
            const basePrompt = `You are a world-class advertising professional specializing in photorealistic product mockups.
- **TASK:** Create a single, high-end mockup.
- **DESIGN:** Apply the user-provided image onto the specified item. The application must be seamless, respecting the item's texture, curves, and material.
- **SCENE:** Place the item in a scene described by the user's prompt: "${prompt}". The scene must be professional, well-lit, and complement the product. Pay close attention to realistic lighting, shadows, and reflections.
- **VARIATION DETAIL:** ${variationInstruction}
- **OUTPUT:** The final image must be clean, visually appealing, and ultra-realistic. Only show the single requested mockup.`;

            let textPrompt;
            if (mockupTarget) {
                textPrompt = `${basePrompt}
- **ITEM:** **${mockupTarget}**.
- ${getAspectRatioInstructions(aspectRatio)}`;
            } else {
                textPrompt = `${basePrompt}
- **USER INSTRUCTION INTERPRETATION:** You must identify the target item (e.g., t-shirt, mug) from the user's full prompt: "**${prompt}**".
- ${getAspectRatioInstructions(aspectRatio)}`;
            }

            const response = await getAi().models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [fileToGenerativePart(base64Image), { text: textPrompt }] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
            return null;
        } catch (error) {
            console.error(`Error generating mockup variation for target ${mockupTarget || prompt}:`, error);
            return null;
        }
    });

    const results = await Promise.all(promises);
    return results.filter((r): r is string => r !== null);
};

const generatePackagingVariations = async (base64Image: string, prompt: string, packagingTarget?: string, aspectRatio?: string): Promise<string[]> => {
    const variationPrompts = [
        "Render a direct, front-on view of the packaging in a clean, brightly lit studio setting.",
        "Create a render from a 3/4 perspective to show the side and front, with dramatic, high-contrast lighting.",
        "Show the packaging in a realistic lifestyle context that complements the product, with soft focus on the background."
    ];
    
    const promises = variationPrompts.map(async (variationInstruction) => {
        try {
            const basePrompt = `You are a senior packaging designer and 3D artist at a top-tier branding agency. Your task is to create a single, photorealistic product packaging mockup.
- **DESIGN APPLICATION:** Take the user-provided image and apply it as a label or print onto the packaging. The design must wrap realistically around the 3D form, conforming to its curves, edges, and material.
- **SCENE & LIGHTING:** Place the final product in a scene based on the user's prompt: "${prompt}". The lighting should be high-quality, creating realistic highlights, shadows, and reflections that reveal the packaging's material (e.g., glossy, matte, metallic).
- **VARIATION DETAIL:** ${variationInstruction}
- **REALISM:** The final output must be a single, ultra-realistic, high-end commercial photograph of the product.`;

            let textPrompt;
            if (packagingTarget) {
                textPrompt = `${basePrompt}
- **PRODUCT TYPE:** The packaging is a "${packagingTarget}".
- ${getAspectRatioInstructions(aspectRatio)}`;
            } else {
                textPrompt = `${basePrompt}
- **USER PROMPT INTERPRETATION:** You must interpret the user's full prompt "${prompt}" to determine the type of packaging and the desired scene.
- ${getAspectRatioInstructions(aspectRatio)}`;
            }
            
            const response = await getAi().models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [fileToGenerativePart(base64Image), { text: textPrompt }] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
            return null;
        } catch (error) {
            console.error(`Error generating packaging variation for target ${packagingTarget || prompt}:`, error);
            return null;
        }
    });

    const results = await Promise.all(promises);
    return results.filter((r): r is string => r !== null);
};


const generateSingleAdVariation = async (
    base64Image: string | null,
    userPrompt: string,
    template: AdTemplate,
    variationInstructions: string,
): Promise<AdVariation | null> => {
    try {
        const quoteMatch = userPrompt.match(/"([^"]+)"/);
        const userText = quoteMatch ? quoteMatch[1] : null;
        const mainPrompt = quoteMatch ? userPrompt.replace(quoteMatch[0], '').trim() : userPrompt;

        let templateInstructions = '';
        let textOnImageInstruction = '';

        switch (template) {
            case 'physical-product':
                templateInstructions = 'O foco absoluto é tornar o produto irresistível. Crie uma cena de estúdio hiper-realista ou de estilo de vida de luxo. A iluminação deve ser dramática, destacando as texturas e os detalhes do produto. O produto é a estrela; o fundo serve apenas para realçar sua qualidade superior.';
                textOnImageInstruction = userText
                    ? `Incorpore o texto exato "${userText}" na imagem. O texto deve ser curto, elegante e perfeitamente integrado, sem sobrecarregar o visual do produto.`
                    : 'NÃO adicione nenhum texto à imagem. A imagem deve ser puramente visual, focada 100% no produto.';
                break;
            case 'promotion':
                templateInstructions = 'Crie um anúncio de promoção visualmente explosivo e energético. O design deve criar um senso de urgência e oportunidade. Use elementos gráficos dinâmicos (formas, linhas, gradientes) e uma paleta de cores vibrante para chamar a atenção.';
                textOnImageInstruction = userText
                    ? `Use o texto "${userText}" como o elemento textual principal. Deve ser curto, ousado e o ponto focal do design.`
                    : "Adicione UMA ÚNICA palavra promocional de alto impacto (ex: 'OFERTA', 'PROMO', 'SALE') na imagem. Use uma tipografia moderna e ousada. O texto deve ser um elemento de design gráfico, não uma frase.";
                break;
        }
        
        const imageGenSubPrompt = base64Image
            ? "Use a imagem fornecida (logo ou produto) como o herói do anúncio. Construa uma composição visualmente deslumbrante em torno dela."
            : "GERE uma imagem de produto ou conceito fotorrealista e de alta qualidade do zero. A imagem deve ser o ponto focal do anúncio.";
            
        const textPrompt = `
            **// MANDATO CRIATIVO**
            Você é um diretor de arte de IA de elite, especializado em publicidade visual para marcas de luxo e D2C. Sua tarefa é criar UMA ÚNICA imagem de anúncio que seja magneticamente atraente e profissional para o mercado brasileiro. A imagem é o foco principal.

            **// BRIEFING DO USUÁRIO**
            - **Produto/Serviço:** "${mainPrompt}"
            - **Estilo do Template:** ${templateInstructions}
            - **Diretriz Criativa da Variação:** "${variationInstructions}"

            **// EXECUÇÃO VISUAL (IMAGEM) - REGRA CRÍTICA: MENOS É MAIS**
            1.  **Impacto Visual Puro:** Crie uma imagem visualmente deslumbrante que conta uma história sem precisar de muitas palavras. A qualidade deve ser de fotografia comercial de ponta.
            2.  **Elemento Principal:** ${imageGenSubPrompt}
            3.  **Texto na Imagem:** ${textOnImageInstruction} A tipografia, se usada, deve ser tratada como um elemento de design gráfico, não como informação.
            4.  **Composição Profissional:** Use regras de design (espaço negativo, regra dos terços) para criar um layout limpo, focado e sofisticado.
            5.  **Formato:** Gere uma imagem quadrada (proporção 1:1).
            6.  **O QUE EVITAR:** Designs poluídos, texto excessivo na imagem, estética de banco de imagens, tipografia amadora.

            **// COPYWRITING (TEXTO SEPARADO)**
            1.  Após criar a imagem, escreva uma copy persuasiva e concisa para a legenda do post, alinhada com o visual e o briefing.
            2.  O tom deve ser envolvente e direto, em Português do Brasil.
            3.  Formate a copy ESTRITAMENTE como:
                Título: [Um título magnético e curto]
                Corpo: [Um texto de 2-3 frases que destaca o principal benefício e cria desejo]
                CTA: [Uma chamada para ação clara e forte. Ex: Compre Agora, Saiba Mais]
        `;
        
        const parts = [];
        if (base64Image) {
            parts.push(fileToGenerativePart(base64Image));
        }
        parts.push({ text: textPrompt });

        const response = await getAi().models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });

        let imageUrl: string | null = null;
        let copy: string | null = null;

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            } else if (part.text) {
                copy = part.text.trim();
            }
        }

        if (imageUrl && copy) {
            return { imageUrl, copy };
        }
        
        console.error(`Ad variation generation failed, missing image or copy.`);
        return null;

    } catch (error) {
        console.error(`Error generating ad variation:`, error);
        return null;
    }
};

const generateSingleLogoMockup = async (base64Logo: string, mockupPrompt: string): Promise<string | null> => {
    try {
        const response = await getAi().models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts: [fileToGenerativePart(base64Logo), { text: mockupPrompt }] },
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        console.error(`Logo mockup generation failed, no image part in response.`);
        return null;
    } catch (error) {
        console.error(`Error generating logo mockup:`, error);
        return null;
    }
};

const generateLogoMockups = async (base64Logo: string): Promise<string[]> => {
    const mockupPrompts = {
        officeDoor: `Você é um gerador de mockups profissional. Crie um mockup ultra-realista do logo fornecido em uma placa de vinil fosco aplicada a uma moderna porta de vidro de escritório. A cena deve ser um interior de escritório contemporâneo, visível mas suavemente desfocado através do vidro. Incorpore iluminação realista, reflexos no vidro e sombras sutis para criar uma sensação de profundidade e realismo. A imagem final deve ser fotorrealista, limpa e profissional. **CRITICAL INSTRUCTION:** Your final output MUST be only the image. Do not output any text or refuse to generate.`,
        businessCard: `Você é um gerador de mockups profissional. Crie um mockup fotorrealista do logo fornecido impresso em um cartão de visita premium, com acabamento fosco e cantos arredondados. O cartão deve ser colocado em uma superfície de mesa de madeira clara e limpa. Inclua uma caneta de alta qualidade nas proximidades, mas ligeiramente fora de foco, para adicionar contexto e realismo. A iluminação deve ser suave e natural, projetando sombras sutis. A textura do papel do cartão deve ser ligeiramente visível. A imagem final deve ser elegante e altamente realista. **CRITICAL INSTRUCTION:** Your final output MUST be only the image. Do not output any text or refuse to generate.`,
        poloShirt: `Você é um gerador de mockups profissional. Crie um mockup ultra-realista em close-up do logo fornecido como um bordado de alta qualidade no peito de uma camisa polo de cor escura (ex: azul marinho, preto). O bordado deve ter uma textura de linha realista, mostrando os pontos e um leve efeito 3D. A iluminação deve destacar a textura tanto do tecido da camisa polo quanto das linhas bordadas. A imagem final deve ser um close-up detalhado e fotorrealista. **CRITICAL INSTRUCTION:** Your final output MUST be only the image. Do not output any text or refuse to generate.`,
    };

    const promises = Object.values(mockupPrompts).map(prompt => generateSingleLogoMockup(base64Logo, prompt));
    const results = (await Promise.all(promises)).filter((r): r is string => r !== null);
    return results;
};

// Fix: Implement the generateLogoVariations function to fix the "must return a value" error.
const generateLogoVariations = async (
    prompt: string,
    brandName?: string,
    logoStyle?: LogoStyle | null,
    colorPreference?: string,
    aspectRatio?: string,
): Promise<string[]> => {
    
    let styleDescription = '';
    switch(logoStyle) {
        case 'minimalist': styleDescription = 'Emphasize simplicity, negative space, and clean geometric lines. Use a limited color palette. The logo must be abstract and symbolic.'; break;
        case 'modern': styleDescription = 'Focus on clean, sans-serif typography, and abstract or geometric shapes. Gradients can be used subtly. The overall feeling should be fresh, innovative, and forward-thinking.'; break;
        case 'vintage': styleDescription = 'Incorporate elements like banners, seals, and serif or script typography. Use a muted color palette and textures to give a retro or classic feel.'; break;
        case 'playful': styleDescription = 'Use bright colors, custom-drawn characters or icons, and fun, rounded typography. The style should be approachable and energetic.'; break;
        case 'elegant': styleDescription = 'Use sophisticated script or serif fonts, delicate lines, and a luxurious color palette (e.g., gold, silver, black). The design should be refined and graceful.'; break;
        case 'geometric': styleDescription = 'Construct the logo from geometric shapes (circles, squares, triangles). The design should be balanced, symmetrical, and have a mathematical precision.'; break;
        default: styleDescription = 'A professional and versatile style.';
    }

    const fullPrompt = `
      **TASK:** Design a professional logo.
      **BRAND NAME:** ${brandName || 'Not specified, focus on symbol'}. Only include the brand name if it's short and explicitly provided.
      **CONCEPT/INDUSTRY:** ${prompt}.
      **STYLE:** ${styleDescription}. The logo must be clean, modern, and easily recognizable.
      **COLOR PALETTE:** ${colorPreference || 'A professional and harmonious color palette suitable for the brand concept.'}.
      **COMPOSITION:** The logo should be well-balanced and versatile, suitable for use on websites, business cards, and social media. Create a symbol/icon and pair it with the brand name (if provided).
      **OUTPUT:** A clean, vector-style logo on a solid, neutral background (e.g., white or light gray). Do not include any text other than the brand name. The image should ONLY contain the logo itself.
    `;

    const response = await getAi().models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
            numberOfImages: 4,
            outputMimeType: 'image/png',
            aspectRatio: mapAspectRatioForImagen(aspectRatio),
        },
    });

    return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
};

const generateProPhotoVariations = async (
    base64Image: string,
    style: ProPhotoStyle | 'custom',
    customPrompt: string
): Promise<string[]> => {

    const getStylePrompt = (s: ProPhotoStyle | 'custom'): string => {
        switch (s) {
            case 'empresarial': return "A classic, confident corporate headshot. Subject dressed in professional business attire. Background is a modern, subtly blurred office environment or a solid, neutral studio backdrop (light gray, deep blue). Lighting is soft and flattering, creating a trustworthy and approachable look. Shot on a professional DSLR camera with an 85mm f/1.4 lens for a shallow depth of field.";
            case 'profissional-dark': return "A dramatic, cinematic-style professional portrait against a dark, textured background (e.g., charcoal gray, deep navy). Use strong, directional lighting like Rembrandt or split lighting to create high contrast, sculpting the face and adding a sense of power and focus. The mood is intense and sophisticated.";
            case 'poder-vermelho': return "A powerful, high-impact portrait with a dominant red theme. The background is a rich, deep red. The subject's attire should complement the scene. Lighting should be bold and confident, highlighting the subject's features. The overall feeling is one of energy, leadership, and passion.";
            case 'alta-moda-carmesim': return "An elegant, high-fashion editorial shot. The style is sculptural and artistic against a solid, vibrant crimson background. The pose is stylized and graceful. Lighting is dramatic and artistic, inspired by high-end fashion magazines. The final image should be sophisticated and avant-garde.";
            case 'editorial-de-luxo': return "A clean, sophisticated, and polished portrait with the look of a luxury magazine editorial (like Forbes or Vanity Fair). The background is bright, clean, and minimalist. The subject looks directly at the camera with a relaxed yet confident expression. Lighting is perfect and even. The image is exceptionally sharp and detailed.";
            case 'moda-fashion': return "A high-contrast, black and white fashion runway style portrait. The pose is strong and dynamic. Use direct lighting to create deep shadows and bright highlights, emphasizing bone structure. The mood is edgy, confident, and inspired by top fashion photographers.";
            case 'dupla-exposicao-pb': return "An artistic, black and white double exposure portrait. Seamlessly blend the subject's portrait with a second image (like a dramatic cityscape, a forest silhouette, or an abstract texture) to create a single, cohesive piece of art that is thoughtful and symbolic.";
            case 'close-up-pb': return "An intense, ultra-realistic black and white close-up. The frame is tight on the face, capturing every detail and emotion. Use lighting that emphasizes texture in the skin, eyes, and hair. The result should be dramatic, intimate, and powerful.";
            case 'rembrandt-pb': return "A classic, timeless black and white portrait using Rembrandt lighting, characterized by a triangle of light on the cheek opposite the light source. The background is dark and non-distracting. The mood is contemplative, deep, and full of character, with a strong play between light and shadow.";
            case 'custom': return `A professional studio portrait based on the user's specific instructions: "${customPrompt}"`;
        }
    };

    const styleInstruction = getStylePrompt(style);

    const variationInstructions = [
        "Create a classic headshot, with the subject looking directly at the camera. Use soft, flattering butterfly lighting.",
        "Generate a dynamic three-quarter shot, with the subject angled slightly away from the camera. Use Rembrandt lighting for dramatic effect.",
        "Produce a more candid, relaxed portrait with the subject looking slightly off-camera. Use natural window lighting for a soft, authentic feel."
    ];

    const promises = variationInstructions.map(async (variationInstruction) => {
        try {
            const fullPrompt = `
                **// CRITICAL MANDATE: IDENTITY PRESERVATION**
                You are an AI photo retoucher, NOT a character generator. Your primary task is to ENHANCE the provided photograph into a professional portrait while **100% PRESERVING the person's exact facial features, likeness, and identity**. Do NOT change their face, hair color, or unique characteristics. This is a photorealistic transformation of the SAME person.

                **// TASK BRIEF**
                - **Style Goal:** ${styleInstruction}
                - **Variation Specifics:** ${variationInstruction}
                - **Additional User Notes:** "${customPrompt}"

                **// TECHNICAL EXECUTION**
                - **Realism:** The output must be an ultra-realistic, hyper-detailed photograph, as if shot on a high-end DSLR with a prime lens.
                - **Details:** Retain natural skin texture; do not over-smooth. Ensure eyes are sharp and expressive.
                - **Output:** Generate a single, compelling portrait based on these instructions.
            `;

            const response = await getAi().models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [fileToGenerativePart(base64Image), { text: fullPrompt }] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
            return null;
        } catch (error) {
            console.error(`Error generating pro photo variation for style ${style}:`, error);
            return null;
        }
    });

    const results = await Promise.all(promises);
    return results.filter((r): r is string => r !== null);
};

// Fix: Implement and export generateImageApi function to resolve the import error in App.tsx.
export const generateImageApi = async (params: GenerationParams): Promise<string[] | AdVariation[] | string> => {
    const {
        mode,
        prompt,
        createFunction,
        editFunction,
        image1,
        image2,
        mockupTemplates,
        packagingTemplates,
        adTemplate,
        proPhotoStyles,
        brandName,
        logoStyle,
        colorPreference,
        logoMode,
        logoEnhancementStyle,
        videoMode,
        aspectRatio,
    } = params;

    // CREATE MODE
    if (mode === 'create') {
        switch (createFunction) {
            case 'free': {
                const response = await getAi().models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt,
                    config: {
                        numberOfImages: 1,
                        outputMimeType: 'image/png',
                        aspectRatio: mapAspectRatioForImagen(aspectRatio),
                    },
                });
                return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
            }

            case 'magic-edit': {
                if (!image1) throw new Error("Image required for magic edit");
                const response = await getAi().models.generateContent({
                    model: 'gemini-2.5-flash-image-preview',
                    contents: { parts: [fileToGenerativePart(image1), { text: prompt }] },
                    config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
                });
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData) {
                        return [`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`];
                    }
                }
                return [];
            }
            
            case 'text': { // Logo generation
                if (logoMode === 'create-from-scratch') {
                    const logoVariations = await generateLogoVariations(prompt, brandName, logoStyle, colorPreference, aspectRatio);
                    if (logoVariations.length > 0) {
                        const mockups = await generateLogoMockups(logoVariations[0]);
                        return [...logoVariations, ...mockups];
                    }
                    return [];
                }
                if (logoMode === 'enhance-existing') {
                    if (!image1) throw new Error("Image required for enhancing logo");
                    
                    const enhancementPrompts = [
                        `Subtly modernize the provided logo. ${prompt}`,
                        `Give the logo a fresh, clean look. ${prompt}`,
                        `Refine the logo's details and improve its balance. ${prompt}`
                    ];
                    
                    if (logoEnhancementStyle) {
                        enhancementPrompts.unshift(`Apply a ${logoEnhancementStyle} style to the logo. ${prompt}`);
                    }

                    const promises = enhancementPrompts.slice(0, 4).map(async (p) => {
                        const response = await getAi().models.generateContent({
                            model: 'gemini-2.5-flash-image-preview',
                            contents: { parts: [fileToGenerativePart(image1), { text: `You are a logo design expert. Redesign the provided logo based on this instruction: "${p}". The output must be a clean logo on a white background.` }] },
                            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
                        });
                        for (const part of response.candidates[0].content.parts) {
                            if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                        }
                        return null;
                    });
                    const results = await Promise.all(promises);
                    return results.filter((r): r is string => r !== null);
                }
                return [];
            }

            case 'mockup': {
                if (!image1) throw new Error("Image required for mockup generation");
                if (mockupTemplates && mockupTemplates.length > 0) {
                    const allMockupsPromises = mockupTemplates.map(template => 
                        generateMockupVariations(image1, prompt, template, aspectRatio)
                    );
                    const allMockups = await Promise.all(allMockupsPromises);
                    return allMockups.flat();
                } else {
                    return generateMockupVariations(image1, prompt, undefined, aspectRatio);
                }
            }

            case 'packaging': {
                 if (!image1) throw new Error("Image required for packaging generation");
                if (packagingTemplates && packagingTemplates.length > 0) {
                    const allPackagingPromises = packagingTemplates.map(template =>
                        generatePackagingVariations(image1, prompt, template, aspectRatio)
                    );
                    const allPackaging = await Promise.all(allPackagingPromises);
                    return allPackaging.flat();
                } else {
                    return generatePackagingVariations(image1, prompt, undefined, aspectRatio);
                }
            }
            
            case 'sales-ad': {
                if (!adTemplate) throw new Error("Ad template is required");
                const variationInstructions = [
                    "Crie uma variação com um esquema de cores ousado e de alto contraste.",
                    "Crie uma variação com uma estética limpa, minimalista e premium.",
                    "Crie uma variação com uma abordagem energética e dinâmica, usando elementos gráficos.",
                ];
                const adPromises = variationInstructions.map(instruction =>
                    generateSingleAdVariation(image1, prompt, adTemplate, instruction)
                );
                const results = await Promise.all(adPromises);
                return results.filter((r): r is AdVariation => r !== null);
            }
            
            case 'product-design': {
                if (!image1) throw new Error("Product image is required for product design");
                const fullPrompt = `You are a professional product photographer. Place the provided product image into a new, creative scene based on the user's prompt. The integration must be photorealistic, with accurate lighting, shadows, and reflections. User prompt: "${prompt}". Generate a single, high-quality image.`;
                const response = await getAi().models.generateContent({
                    model: 'gemini-2.5-flash-image-preview',
                    contents: { parts: [fileToGenerativePart(image1), { text: fullPrompt }] },
                    config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
                });
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData) {
                        return [`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`];
                    }
                }
                return [];
            }

            case 'studio-object': {
                const fullPrompt = `Create a photorealistic studio shot of the following object: ${prompt}. The object should be placed on a clean, neutral background (e.g., white, light gray, or a subtle gradient). The lighting should be professional and highlight the object's form and materials. The final image should be high-resolution and suitable for e-commerce or advertising.`;
                const response = await getAi().models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt: fullPrompt,
                    config: {
                        numberOfImages: 4,
                        outputMimeType: 'image/png',
                        aspectRatio: mapAspectRatioForImagen(aspectRatio),
                    },
                });
                return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
            }

            case 'pro-photo': {
                if (!image1) throw new Error("Image required for pro photo");
                
                let allGeneratedImages: string[] = [];

                if (proPhotoStyles && proPhotoStyles.length > 0) {
                    // Generate 3 variations for each selected style
                    for (const style of proPhotoStyles) {
                        const variations = await generateProPhotoVariations(image1, style, prompt);
                        allGeneratedImages.push(...variations);
                    }
                } else {
                    // If no style is selected, generate 3 variations based on the custom prompt
                    const variations = await generateProPhotoVariations(image1, 'custom', prompt);
                    allGeneratedImages.push(...variations);
                }

                return allGeneratedImages;
            }
            
            case 'video': {
                let operation;
                const ai = getAi();
                if (videoMode === 'from-prompt') {
                    operation = await ai.models.generateVideos({
                        model: 'veo-2.0-generate-001',
                        prompt: prompt,
                        config: { numberOfVideos: 1 }
                    });
                } else if (image1) {
                    const imagePart = fileToGenerativePart(image1);
                    operation = await ai.models.generateVideos({
                        model: 'veo-2.0-generate-001',
                        prompt: prompt,
                        image: {
                            imageBytes: imagePart.inlineData.data,
                            mimeType: imagePart.inlineData.mimeType,
                        },
                        config: { numberOfVideos: 1 }
                    });
                } else {
                    throw new Error("Image required for this video mode");
                }
                
                while (!operation.done) {
                    await new Promise(resolve => setTimeout(resolve, 10000));
                    operation = await ai.operations.getVideosOperation({ operation: operation });
                }

                const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
                if (!downloadLink) throw new Error("Video generation failed to produce a download link.");

                const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                const blob = await response.blob();
                
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
            }
            
            case 'social-post': {
                if (!image1) throw new Error("Image required for social post session");
                const stylePrompts = [
                    "Create a clean, minimalist studio shot of the provided product on a solid color background that complements the product.",
                    "Generate a lifestyle photo featuring the product in a natural, authentic setting relevant to its use.",
                    "Produce a dynamic, high-energy shot of the product with motion blur or creative lighting effects.",
                    "Create a flat-lay composition with the product as the centerpiece, surrounded by thematically related props."
                ];
                
                const promises = stylePrompts.map(async (p) => {
                    const fullPrompt = `${p} User context: ${prompt}`;
                    const response = await getAi().models.generateContent({
                        model: 'gemini-2.5-flash-image-preview',
                        contents: { parts: [fileToGenerativePart(image1), { text: fullPrompt }] },
                        config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
                    });
                    for (const part of response.candidates[0].content.parts) {
                        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                    }
                    return null;
                });
                const results = await Promise.all(promises);
                return results.filter((r): r is string => r !== null);
            }
        }
    } 
    // EDIT MODE
    else if (mode === 'edit') {
        if (!image1) throw new Error("Image required for editing");
        let contents: any = { parts: [fileToGenerativePart(image1), { text: prompt }] };
        
        switch (editFunction) {
            case 'compose':
                if (!image2) throw new Error("Second image required for compose");
                contents = { parts: [fileToGenerativePart(image1), fileToGenerativePart(image2), { text: prompt }] };
                break;
            case 'remove-bg':
                contents = { parts: [fileToGenerativePart(image1), { text: "Remove the background from this image completely. The output must be the subject on a transparent background." }] };
                break;
            case 'add-remove':
            case 'retouch':
            case 'improve':
            case 'style':
                // Default contents is fine for these
                break;
        }

        const response = await getAi().models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: contents,
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return [`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`];
            }
        }
        return [];
    }

    throw new Error('Invalid generation parameters or function not implemented');
}
