import { mysqlTable, int, varchar, text, boolean, decimal, date, foreignKey } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt, color } from "@/drizzle/schemaHelpers";
import { members } from "@/modules/members/db-schema/members";
import { paymentMethods } from "@/drizzle/schema/paymentMethods";
import { churches } from "@/modules/churches/db-schema/churches";

export const donationCampaignCategories = mysqlTable("donation_campaign_categories", {
  id,
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  color,
  visible: boolean("visible").default(true),
  createdAt,
  updatedAt,
})

export const donationCampaigns = mysqlTable("donation_campaigns", {
  id,
  categoryId: int("category_id").notNull(),
  churchId: int("church_id").references(() => churches.id, {
    onUpdate: "cascade",
    onDelete: "set null"
  }),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  goal: decimal("goal", {
    precision: 10,
    scale: 2
  }).notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  createdAt,
  updatedAt,
}, (table) => [
  foreignKey({
    columns: [table.categoryId],
    foreignColumns: [donationCampaignCategories.id],
    name: "fk_fundraising_campaigns_category_id",
  })
])

export const donations = mysqlTable("donations", {
  id,
  campaignId: int("campaign_id").references(() => donationCampaigns.id, {
    onDelete: "cascade",
    onUpdate: "cascade"
  }).notNull(),
  memberId: int("member_id").references(() => members.id, {
    onDelete: "set null",
    onUpdate: "cascade"
  }),
  date: date("date").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  donor: varchar("donor", { length: 150 }).default(""),
  note: text("note"),
  paymentMethodId: int("payment_method_id").references(() => paymentMethods.id, {
    onDelete: "set null",
    onUpdate: "cascade"
  }),
  transactionCode: varchar("transaction_code", { length: 100 }), // opcional para transferencias
  createdAt,
  updatedAt,
})

export type DonationCampaignCategories = typeof donationCampaignCategories.$inferSelect
export type NewDonationCampaignCategory = typeof donationCampaignCategories.$inferInsert
export type DonationCampaigns = typeof donationCampaigns.$inferSelect
export type NewDonationCampaign = typeof donationCampaigns.$inferInsert
export type Donations = typeof donations.$inferSelect
export type NewDonation = typeof donations.$inferInsert
