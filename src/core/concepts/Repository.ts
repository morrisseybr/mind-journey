import type { Entity } from "./Entity";
import type { ID } from "./ID";

export interface Repository<EntityID extends ID, E extends Entity<EntityID>> {
	newId(): EntityID;
	getById(id: EntityID): Promise<E | null>;
	save(entity: E): Promise<void>;
}
