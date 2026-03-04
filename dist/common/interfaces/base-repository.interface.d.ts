export interface IRepository<T> {
    findById(id: string): Promise<T | null>;
    findOne(filter: Partial<T> | Record<string, unknown>): Promise<T | null>;
    findAll(filter?: Partial<T> | Record<string, unknown>): Promise<T[]>;
    create(data: Partial<T>): Promise<T>;
    updateById(id: string, update: Partial<T>): Promise<T | null>;
    deleteById(id: string): Promise<T | null>;
}
