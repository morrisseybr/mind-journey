import { Entity } from "../concepts/Entity";
import { DocumentID } from "./DocumentID";

interface DocumentModel {
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
}

interface CreateDocumentProps {
	id?: DocumentID;
	title: string;
	content?: string;
}

interface ReconstituteDocumentProps {
	id: DocumentID;
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
}

export class Document extends Entity<DocumentID, DocumentModel> {
	private constructor(id: DocumentID, model: DocumentModel) {
		super(id, model);
	}

	/**
	 * Factory para criar um novo documento
	 */
	static create(props: CreateDocumentProps): Document {
		const now = new Date();
		const id = props.id ?? DocumentID.generate();

		return new Document(id, {
			title: props.title,
			content: props.content ?? "",
			createdAt: now,
			updatedAt: now,
		});
	}

	/**
	 * Factory para reconstituir um documento do banco de dados
	 */
	static reconstitute(props: ReconstituteDocumentProps): Document {
		return new Document(props.id, {
			title: props.title,
			content: props.content,
			createdAt: props.createdAt,
			updatedAt: props.updatedAt,
		});
	}

	get title(): string {
		return this.model.title;
	}

	get content(): string {
		return this.model.content;
	}

	get createdAt(): Date {
		return this.model.createdAt;
	}

	get updatedAt(): Date {
		return this.model.updatedAt;
	}

	/**
	 * Atualiza o conteúdo do documento
	 */
	updateContent(content: string): void {
		this.model = {
			...this.model,
			content,
			updatedAt: new Date(),
		};
	}

	/**
	 * Renomeia o documento
	 */
	rename(title: string): void {
		this.model = {
			...this.model,
			title,
			updatedAt: new Date(),
		};
	}
}
