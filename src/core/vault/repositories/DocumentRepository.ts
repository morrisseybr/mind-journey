import type { Document } from "../Document";
import type { DocumentID } from "../DocumentID";

export interface DocumentRepository {
	/**
	 * Lista todos os documentos ordenados por data de atualização (mais recente primeiro)
	 */
	list(): Promise<Document[]>;

	/**
	 * Busca um documento pelo ID
	 */
	getById(id: DocumentID): Promise<Document | null>;

	/**
	 * Salva um documento (cria ou atualiza)
	 */
	save(document: Document): Promise<Document>;

	/**
	 * Exclui um documento pelo ID
	 */
	delete(id: DocumentID): Promise<void>;
}
