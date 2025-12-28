import { Document } from "@/core/vault/Document";
import { DocumentID } from "@/core/vault/DocumentID";
import type { DocumentRepository } from "@/core/vault/repositories/DocumentRepository";
import type { PrismaClient } from "../../../../generated/prisma";

export class PrismaDocumentRepository implements DocumentRepository {
	constructor(private readonly prisma: PrismaClient) {}

	async list(): Promise<Document[]> {
		const documents = await this.prisma.document.findMany({
			orderBy: { updatedAt: "desc" },
		});

		return documents.map((doc) =>
			Document.reconstitute({
				id: DocumentID.create(doc.id),
				title: doc.title,
				content: doc.content,
				createdAt: doc.createdAt,
				updatedAt: doc.updatedAt,
			}),
		);
	}

	async getById(id: DocumentID): Promise<Document | null> {
		const doc = await this.prisma.document.findUnique({
			where: { id: id.toString() },
		});

		if (!doc) {
			return null;
		}

		return Document.reconstitute({
			id: DocumentID.create(doc.id),
			title: doc.title,
			content: doc.content,
			createdAt: doc.createdAt,
			updatedAt: doc.updatedAt,
		});
	}

	async save(document: Document): Promise<Document> {
		const data = {
			title: document.title,
			content: document.content,
		};

		// Se o ID começa com "temp_", é um documento novo que precisa ser criado
		const isNewDocument = document.id.toString().startsWith("temp_");

		if (isNewDocument) {
			const created = await this.prisma.document.create({
				data,
			});

			return Document.reconstitute({
				id: DocumentID.create(created.id),
				title: created.title,
				content: created.content,
				createdAt: created.createdAt,
				updatedAt: created.updatedAt,
			});
		}

		const updated = await this.prisma.document.upsert({
			where: { id: document.id.toString() },
			update: data,
			create: {
				id: document.id.toString(),
				...data,
			},
		});

		return Document.reconstitute({
			id: DocumentID.create(updated.id),
			title: updated.title,
			content: updated.content,
			createdAt: updated.createdAt,
			updatedAt: updated.updatedAt,
		});
	}

	async delete(id: DocumentID): Promise<void> {
		await this.prisma.document.delete({
			where: { id: id.toString() },
		});
	}
}
