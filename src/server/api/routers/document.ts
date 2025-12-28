import { Document } from "@/core/vault/Document";
import { DocumentID } from "@/core/vault/DocumentID";
import { PrismaDocumentRepository } from "@/server/db/prisma/PrismaDocumentRepository";
import { createTRPCRouter, publicProcedure } from "../trpc";
import {
	createDocumentSchema,
	deleteDocumentSchema,
	getDocumentByIdSchema,
	renameDocumentSchema,
	updateDocumentSchema,
} from "./schemas/document.schema";

export const documentRouter = createTRPCRouter({
	/**
	 * Lista todos os documentos ordenados por data de atualização
	 */
	list: publicProcedure.query(async ({ ctx }) => {
		const repository = new PrismaDocumentRepository(ctx.db);
		const documents = await repository.list();

		return documents.map((doc) => ({
			id: doc.id.toString(),
			title: doc.title,
			content: doc.content,
			createdAt: doc.createdAt,
			updatedAt: doc.updatedAt,
		}));
	}),

	/**
	 * Busca um documento pelo ID
	 */
	getById: publicProcedure
		.input(getDocumentByIdSchema)
		.query(async ({ ctx, input }) => {
			const repository = new PrismaDocumentRepository(ctx.db);
			const document = await repository.getById(DocumentID.create(input.id));

			if (!document) {
				return null;
			}

			return {
				id: document.id.toString(),
				title: document.title,
				content: document.content,
				createdAt: document.createdAt,
				updatedAt: document.updatedAt,
			};
		}),

	/**
	 * Cria um novo documento com título
	 */
	create: publicProcedure
		.input(createDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			const repository = new PrismaDocumentRepository(ctx.db);

			const document = Document.create({
				title: input.title,
			});

			const savedDocument = await repository.save(document);

			return {
				id: savedDocument.id.toString(),
				title: savedDocument.title,
				content: savedDocument.content,
				createdAt: savedDocument.createdAt,
				updatedAt: savedDocument.updatedAt,
			};
		}),

	/**
	 * Atualiza o conteúdo de um documento (para autosave)
	 */
	update: publicProcedure
		.input(updateDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			const repository = new PrismaDocumentRepository(ctx.db);
			const existingDocument = await repository.getById(
				DocumentID.create(input.id),
			);

			if (!existingDocument) {
				throw new Error("Documento não encontrado");
			}

			existingDocument.updateContent(input.content);
			const savedDocument = await repository.save(existingDocument);

			return {
				id: savedDocument.id.toString(),
				title: savedDocument.title,
				content: savedDocument.content,
				createdAt: savedDocument.createdAt,
				updatedAt: savedDocument.updatedAt,
			};
		}),

	/**
	 * Renomeia um documento
	 */
	rename: publicProcedure
		.input(renameDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			const repository = new PrismaDocumentRepository(ctx.db);
			const existingDocument = await repository.getById(
				DocumentID.create(input.id),
			);

			if (!existingDocument) {
				throw new Error("Documento não encontrado");
			}

			existingDocument.rename(input.title);
			const savedDocument = await repository.save(existingDocument);

			return {
				id: savedDocument.id.toString(),
				title: savedDocument.title,
				content: savedDocument.content,
				createdAt: savedDocument.createdAt,
				updatedAt: savedDocument.updatedAt,
			};
		}),

	/**
	 * Exclui um documento
	 */
	delete: publicProcedure
		.input(deleteDocumentSchema)
		.mutation(async ({ ctx, input }) => {
			const repository = new PrismaDocumentRepository(ctx.db);
			await repository.delete(DocumentID.create(input.id));
			return { success: true };
		}),
});
