import type { CollectionConfig } from "payload";
import { anyStaff, editors } from "@/access";

/**
 * Portal renewal / payment intents.
 * A payment gateway (card + MoMo) will complete these later; for now the portal
 * records the member’s chosen method and amount as awaiting_payment.
 */
export const MembershipRenewals: CollectionConfig = {
  slug: "membership-renewals",
  labels: { singular: "Membership renewal", plural: "Membership renewals" },
  admin: {
    group: "People",
    useAsTitle: "id",
    defaultColumns: ["member", "paymentMethod", "status", "amount", "createdAt"],
    description:
      "Renewal requests from the member portal. When the payment gateway is connected, paid rows will update membership dates automatically.",
  },
  access: {
    // Portal creates rows via server action with overrideAccess after session check.
    create: () => false,
    read: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  fields: [
    {
      name: "member",
      type: "relationship",
      relationTo: "members",
      required: true,
      label: "Member company",
    },
    {
      name: "memberAccount",
      type: "relationship",
      relationTo: "member-accounts",
      label: "Portal account",
    },
    {
      name: "paymentMethod",
      type: "select",
      required: true,
      label: "Payment method",
      options: [
        { label: "Credit / debit card", value: "card" },
        { label: "Mobile Money (MoMo)", value: "momo" },
      ],
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "awaiting_payment",
      label: "Status",
      options: [
        { label: "Awaiting payment", value: "awaiting_payment" },
        { label: "Paid", value: "paid" },
        { label: "Failed", value: "failed" },
        { label: "Cancelled", value: "cancelled" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "amount",
      type: "number",
      label: "Amount",
      admin: { description: "Numeric amount in the currency below (placeholder until dues are configured)." },
    },
    {
      name: "currency",
      type: "text",
      defaultValue: "XAF",
      label: "Currency",
      admin: { position: "sidebar" },
    },
    {
      name: "periodYears",
      type: "number",
      defaultValue: 1,
      label: "Renewal period (years)",
      admin: { position: "sidebar" },
    },
    {
      name: "gatewayRef",
      type: "text",
      label: "Gateway reference",
      admin: {
        description: "Filled by the payment provider once integrated.",
        position: "sidebar",
      },
    },
    {
      name: "notes",
      type: "textarea",
      label: "Notes",
    },
  ],
};
