"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, Button, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

type TabType = "records" | "alerts" | "access";
type RecordType = "on-chain" | "off-chain";
type RecordStatus = "verified" | "pending" | "flagged";

interface AuditRecord {
  id: string;
  asset: string;
  type: RecordType;
  action: string;
  date: string;
  actor: string;
  status: RecordStatus;
  details: string;
  transactionHash?: string;
}

const mockAuditRecords: AuditRecord[] = [
  {
    id: "rec_1",
    asset: "MinerX Technologies",
    type: "on-chain",
    action: "Token Minting",
    date: "2026-01-15 14:32:00",
    actor: "Smart Contract",
    status: "verified",
    details: "Issuance of 80,000 tokens at 100 USD each for Series A capital raise. Transaction validated by institutional nodes.",
    transactionHash: "0x7f9fade1c8d57a7af66ab4ead79fade1c8d57a7af66ab4ead7c2c2eb7b11a91385",
  },
  {
    id: "rec_2",
    asset: "MinerX Technologies",
    type: "off-chain",
    action: "Committee Approval",
    date: "2026-01-14 10:15:00",
    actor: "Investment Committee",
    status: "verified",
    details: "Investment proposal unanimously approved by committee. AI Score: 92/100.",
  },
  {
    id: "rec_3",
    asset: "Modular Innovation Real Estate",
    type: "on-chain",
    action: "Dividend Distribution",
    date: "2026-01-13 09:00:00",
    actor: "Smart Contract",
    status: "verified",
    details: "Automatic dividend distribution Q4 2025. Total distributed: $1,850,000 USD.",
    transactionHash: "0x8a2f5c3d1e9b7a6f4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b3f91",
  },
  {
    id: "rec_4",
    asset: "Startups Innovation Fund",
    type: "off-chain",
    action: "Due Diligence",
    date: "2026-01-12 16:45:00",
    actor: "Asset Manager",
    status: "pending",
    details: "Q3 2025 financial documentation review. Pending projection verification.",
  },
  {
    id: "rec_5",
    asset: "Capital Market Fund",
    type: "on-chain",
    action: "Token Transfer",
    date: "2026-01-11 11:20:00",
    actor: "External User",
    status: "flagged",
    details: "Transfer of 5,000 tokens detected. Requires compliance review due to unusual volume.",
    transactionHash: "0xb4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c59a21",
  },
];

type AlertSeverity = "high" | "medium" | "low";

interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  date: string;
  asset: string;
  resolved?: boolean;
}

const mockAlerts: Alert[] = [
  {
    id: "alert_1",
    severity: "high",
    title: "Unusual Transfer",
    description: "Token transfer detected exceeding established limit",
    date: "2024-01-11",
    asset: "Polanco Shopping Center",
    resolved: false,
  },
  {
    id: "alert_2",
    severity: "medium",
    title: "Pending Documentation",
    description: "Incomplete due diligence for new asset",
    date: "2024-01-12",
    asset: "Renewable Energy Portfolio",
    resolved: false,
  },
  {
    id: "alert_3",
    severity: "low",
    title: "Valuation Update",
    description: "Quarterly valuation pending registration",
    date: "2024-01-10",
    asset: "Reforma Tower CDMX",
    resolved: true,
  },
];


export default function AuditorDashboard() {
  const router = useRouter();
  const t = useTranslations("audit");
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");
  const tRoles = useTranslations("roles");
  const [activeTab, setActiveTab] = useState<TabType>("records");
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(mockAuditRecords[0]);

  const stats = {
    totalRecords: mockAuditRecords.length,
    onChain: mockAuditRecords.filter((r) => r.type === "on-chain").length,
    offChain: mockAuditRecords.filter((r) => r.type === "off-chain").length,
    flagged: mockAuditRecords.filter((r) => r.status === "flagged").length,
    activeAlerts: mockAlerts.filter((a) => !a.resolved).length,
  };

  const tabs = [
    { id: "records" as TabType, label: t("records"), icon: "list_alt" },
    { id: "alerts" as TabType, label: t("alerts"), icon: "warning" },
    { id: "access" as TabType, label: t("accessControl"), icon: "security" },
  ];

  const getStatusBadge = (status: RecordStatus) => {
    const config = {
      verified: { variant: "success" as const, icon: "check_circle" },
      pending: { variant: "warning" as const, icon: "schedule" },
      flagged: { variant: "danger" as const, icon: "flag" },
    };
    return config[status];
  };

  const getTypeBadge = (type: RecordType) => {
    return type === "on-chain"
      ? { color: "bg-accent text-white", icon: "link" }
      : { color: "bg-info text-white", icon: "sync" };
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="h-16 border-b border-border-light bg-background-secondary flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full bg-error/20 text-error flex items-center justify-center hover:bg-error/30 transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent">shield</span>
            <h1 className="text-lg font-display font-bold text-foreground">
              {t("auditPanel")}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" icon="download">
            {t("exportReport")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon="logout"
            onClick={() => router.push("/")}
          >
            {tAuth("logout")}
          </Button>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card padding="md" className="bg-accent/10 border-accent/20">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-accent text-2xl">
                description
              </span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalRecords}</p>
                <p className="text-xs text-foreground-secondary">{t("totalRecords")}</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-accent text-2xl">link</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.onChain}</p>
                <p className="text-xs text-foreground-secondary">{t("onChain")}</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-info text-2xl">sync</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.offChain}</p>
                <p className="text-xs text-foreground-secondary">{t("offChain")}</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-error text-2xl">flag</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.flagged}</p>
                <p className="text-xs text-foreground-secondary">{tCommon("warning")}</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-warning text-2xl">
                notifications_active
              </span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.activeAlerts}</p>
                <p className="text-xs text-foreground-secondary">{t("activeAlerts")}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-accent text-white"
                  : "text-foreground-secondary hover:bg-background-tertiary"
              )}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "records" && (
          <>
            {/* Audit Records Table */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-foreground-secondary">
                  search
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  {t("auditRecords")}
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-light">
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Asset
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        {t("type")}
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        {t("action")}
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        {t("dateTime")}
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        {t("actor")}
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockAuditRecords.map((record) => {
                      const typeBadge = getTypeBadge(record.type);
                      const statusBadge = getStatusBadge(record.status);
                      const isSelected = selectedRecord?.id === record.id;

                      return (
                        <tr
                          key={record.id}
                          className={cn(
                            "border-b border-border-light/50 cursor-pointer transition-colors",
                            isSelected
                              ? "bg-accent/5"
                              : "hover:bg-background-tertiary"
                          )}
                          onClick={() => setSelectedRecord(record)}
                        >
                          <td className="py-4 px-4">
                            <span className="font-medium text-foreground">
                              {record.asset}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium",
                                typeBadge.color
                              )}
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                {typeBadge.icon}
                              </span>
                              {record.type}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary">
                            {record.action}
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary text-sm">
                            {record.date}
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary">
                            {record.actor}
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant={statusBadge.variant} size="sm">
                              <span className="material-symbols-outlined text-[12px] mr-1">
                                {statusBadge.icon}
                              </span>
                              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            <button className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center hover:bg-accent/20 transition-colors">
                              <span className="material-symbols-outlined text-[18px]">
                                visibility
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Detail Panel */}
            {selectedRecord && (
              <Card padding="lg">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent">
                      description
                    </span>
                    <h2 className="text-lg font-semibold text-foreground">
                      {t("recordDetails")}
                    </h2>
                  </div>
                  <button className="text-foreground-muted hover:text-foreground">
                    <span className="material-symbols-outlined">open_in_full</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Asset
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.asset}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Action
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.action}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Actor
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.actor}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Date and Time
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Status
                      </p>
                      <Badge variant={getStatusBadge(selectedRecord.status).variant} size="sm">
                        {selectedRecord.status.charAt(0).toUpperCase() + selectedRecord.status.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Type
                      </p>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium",
                          getTypeBadge(selectedRecord.type).color
                        )}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {getTypeBadge(selectedRecord.type).icon}
                        </span>
                        {selectedRecord.type}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                      Details
                    </p>
                    <p className="text-sm text-foreground-secondary leading-relaxed">
                      {selectedRecord.details}
                    </p>
                  </div>
                </div>

                {selectedRecord.transactionHash && (
                  <div className="mt-6 pt-6 border-t border-border-light">
                    <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">
                      {t("transactionHash")}
                    </p>
                    <div className="bg-background-tertiary rounded-lg p-4">
                      <code className="text-sm text-accent break-all">
                        {selectedRecord.transactionHash}
                      </code>
                    </div>
                  </div>
                )}
              </Card>
            )}
          </>
        )}

        {activeTab === "alerts" && (
          <Card padding="lg">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-warning">warning</span>
              <h2 className="text-lg font-semibold text-foreground">
                {t("alertsAndNotifications")}
              </h2>
            </div>

            <div className="space-y-4">
              {mockAlerts.map((alert) => {
                const severityConfig = {
                  high: {
                    icon: "warning",
                    iconBg: "bg-error/10",
                    iconColor: "text-error",
                    badgeBg: "bg-error",
                    badgeText: "text-white",
                    label: "High",
                  },
                  medium: {
                    icon: "schedule",
                    iconBg: "bg-warning/10",
                    iconColor: "text-warning",
                    badgeBg: "bg-warning",
                    badgeText: "text-white",
                    label: "Medium",
                  },
                  low: {
                    icon: "trending_up",
                    iconBg: "bg-foreground-muted/10",
                    iconColor: "text-foreground-muted",
                    badgeBg: "bg-foreground-muted/20",
                    badgeText: "text-foreground-secondary",
                    label: "Low",
                  },
                };

                const config = severityConfig[alert.severity];

                return (
                  <div
                    key={alert.id}
                    className="p-4 rounded-xl border border-border-light bg-background-secondary"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            config.iconBg
                          )}
                        >
                          <span
                            className={cn(
                              "material-symbols-outlined text-xl",
                              config.iconColor
                            )}
                          >
                            {config.icon}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-foreground">
                              {alert.title}
                            </h3>
                            <span
                              className={cn(
                                "px-2 py-0.5 rounded-full text-xs font-medium",
                                config.badgeBg,
                                config.badgeText
                              )}
                            >
                              {config.label}
                            </span>
                            {alert.resolved && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
                                <span className="material-symbols-outlined text-[14px]">
                                  check_circle
                                </span>
                                {t("resolved")}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-foreground-secondary mt-1">
                            {alert.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-foreground-muted mt-2">
                            <span className="material-symbols-outlined text-[14px]">
                              apartment
                            </span>
                            <span>{alert.asset}</span>
                            <span className="mx-1">•</span>
                            <span>{alert.date}</span>
                          </div>
                        </div>
                      </div>
                      {!alert.resolved && (
                        <Button variant="secondary" size="sm">
                          {t("review")}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {activeTab === "access" && (
          <div className="space-y-6">
            {/* Role Permission Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Investors */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-accent text-2xl">
                    group
                  </span>
                  <h3 className="font-semibold text-foreground">{t("investors")}</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  {t("accessToInvestmentSummary")}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("personalPortfolio")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Returns</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("transactionHistory")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-error text-[18px]">
                      cancel
                    </span>
                    <span className="text-foreground-secondary">{t("sensitiveData")}</span>
                  </div>
                </div>
              </Card>

              {/* Asset Managers */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-warning text-2xl">
                    apartment
                  </span>
                  <h3 className="font-semibold text-foreground">{t("assetManagers")}</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  {t("accessToAssetManagement")}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("assetProposals")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("documentation")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("requestStatus")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-error text-[18px]">
                      cancel
                    </span>
                    <span className="text-foreground-secondary">{t("investmentApproval")}</span>
                  </div>
                </div>
              </Card>

              {/* Auditor */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-accent text-2xl">
                    shield
                  </span>
                  <h3 className="font-semibold text-foreground">{tRoles("auditor")}</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  {t("fullAccessToRecords")}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("completeRecords")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("blockchainTransactions")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("systemLogs")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">{t("auditReports")}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Access Summary */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-accent">
                  trending_up
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  {t("accessSummary")}
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-accent/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-accent">156</p>
                  <p className="text-sm text-foreground-secondary mt-1">{t("accessesToday")}</p>
                </div>
                <div className="bg-accent/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-accent">42</p>
                  <p className="text-sm text-foreground-secondary mt-1">{t("activeUsers")}</p>
                </div>
                <div className="bg-success/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-success">98%</p>
                  <p className="text-sm text-foreground-secondary mt-1">{t("authorizedAccesses")}</p>
                </div>
                <div className="bg-warning/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-warning">3</p>
                  <p className="text-sm text-foreground-secondary mt-1">{t("blockedAttempts")}</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-sm text-foreground-muted py-4">
          © 2026 Real Estate Audit System. Traceability Engine v2.4.1
        </footer>
      </div>
    </div>
  );
}
