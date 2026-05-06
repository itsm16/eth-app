import { pgTable, primaryKey } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";

const usersTable = pgTable("users", {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.varchar({length: 255}).notNull(),
    email: t.varchar({length: 255}).notNull().unique(),
    password: t.text().notNull(),
    role: t.varchar({length: 10}).default("member").notNull(),
})

const projectTable = pgTable("projects", {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.varchar({length: 255}).unique().notNull(),
    created_by: t.integer().references(() => usersTable.id).notNull(),
})

const projectMember = pgTable("project_members", {
    project_id: t.integer().references(() => projectTable.id).notNull(),
    user_id: t.integer().references(() => usersTable.id).notNull(),
},
    (table) => [primaryKey({ columns: [table.user_id, table.project_id] })]
)

const taskTable = pgTable("tasks", {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    project_id: t.integer().references(() => projectTable.id).notNull(),
    assigned_to: t.integer().references(() => usersTable.id),
    title: t.varchar({length: 255}).notNull(),
    description: t.text(),
    status: t.varchar({length: 10}).default("todo").notNull(),
})

export {
    usersTable,
    projectTable,
    projectMember,
    taskTable,
}