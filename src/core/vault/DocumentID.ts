import { ID } from "../concepts/ID";

export class DocumentID extends ID {
	static create(value: string): DocumentID {
		return new DocumentID(value);
	}

	static generate(): DocumentID {
		// CUID será gerado pelo Prisma, mas podemos gerar um temporário se necessário
		const timestamp = Date.now().toString(36);
		const randomPart = Math.random().toString(36).substring(2, 9);
		return new DocumentID(`temp_${timestamp}${randomPart}`);
	}
}
