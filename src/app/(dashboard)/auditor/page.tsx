"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

type TabType = "registros" | "alertas" | "acceso";
type RecordType = "on-chain" | "off-chain";
type RecordStatus = "verificado" | "pendiente" | "marcado";

interface AuditRecord {
  id: string;
  activo: string;
  tipo: RecordType;
  accion: string;
  fecha: string;
  actor: string;
  estado: RecordStatus;
  detalles: string;
  transactionHash?: string;
}

const mockAuditRecords: AuditRecord[] = [
  {
    id: "rec_1",
    activo: "MinerX Technologies",
    tipo: "on-chain",
    accion: "Token Minting",
    fecha: "2026-01-15 14:32:00",
    actor: "Smart Contract",
    estado: "verificado",
    detalles: "Emisión de 80,000 tokens a 100 USD cada uno para el levantamiento de capital serie A. Transacción validada por los nodos institucionales.",
    transactionHash: "0x7f9fade1c8d57a7af66ab4ead79fade1c8d57a7af66ab4ead7c2c2eb7b11a91385",
  },
  {
    id: "rec_2",
    activo: "MinerX Technologies",
    tipo: "off-chain",
    accion: "Aprobación Comité",
    fecha: "2026-01-14 10:15:00",
    actor: "Comité de Inversiones",
    estado: "verificado",
    detalles: "Propuesta de inversión aprobada por unanimidad del comité. Score AI: 92/100.",
  },
  {
    id: "rec_3",
    activo: "Real Estate con Innovación Modular",
    tipo: "on-chain",
    accion: "Distribución de Dividendos",
    fecha: "2026-01-13 09:00:00",
    actor: "Smart Contract",
    estado: "verificado",
    detalles: "Distribución automática de dividendos Q4 2025. Total distribuido: $1,850,000 USD.",
    transactionHash: "0x8a2f5c3d1e9b7a6f4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b3f91",
  },
  {
    id: "rec_4",
    activo: "Startups Innovation Fund",
    tipo: "off-chain",
    accion: "Due Diligence",
    fecha: "2026-01-12 16:45:00",
    actor: "Gestor de Activo",
    estado: "pendiente",
    detalles: "Revisión de documentación financiera Q3 2025. Pendiente verificación de proyecciones.",
  },
  {
    id: "rec_5",
    activo: "Capital Market Fund",
    tipo: "on-chain",
    accion: "Transferencia de Tokens",
    fecha: "2026-01-11 11:20:00",
    actor: "Usuario Externo",
    estado: "marcado",
    detalles: "Transferencia de 5,000 tokens detectada. Requiere revisión de compliance por volumen inusual.",
    transactionHash: "0xb4c8d2e1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c59a21",
  },
];

type AlertSeverity = "alta" | "media" | "baja";

interface Alert {
  id: string;
  severidad: AlertSeverity;
  titulo: string;
  descripcion: string;
  fecha: string;
  activo: string;
  resuelto?: boolean;
}

const mockAlerts: Alert[] = [
  {
    id: "alert_1",
    severidad: "alta",
    titulo: "Transferencia Inusual",
    descripcion: "Detectada transferencia de tokens superior al límite establecido",
    fecha: "2024-01-11",
    activo: "Centro Comercial Polanco",
    resuelto: false,
  },
  {
    id: "alert_2",
    severidad: "media",
    titulo: "Documentación Pendiente",
    descripcion: "Due diligence incompleto para nuevo activo",
    fecha: "2024-01-12",
    activo: "Portafolio Energía Renovable",
    resuelto: false,
  },
  {
    id: "alert_3",
    severidad: "baja",
    titulo: "Actualización de Valuación",
    descripcion: "Valuación trimestral pendiente de registro",
    fecha: "2024-01-10",
    activo: "Torre Reforma CDMX",
    resuelto: true,
  },
];


export default function AuditorDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("registros");
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(mockAuditRecords[0]);

  const stats = {
    registrosTotales: mockAuditRecords.length,
    onChain: mockAuditRecords.filter((r) => r.tipo === "on-chain").length,
    offChain: mockAuditRecords.filter((r) => r.tipo === "off-chain").length,
    marcados: mockAuditRecords.filter((r) => r.estado === "marcado").length,
    alertasActivas: mockAlerts.filter((a) => !a.resuelto).length,
  };

  const tabs = [
    { id: "registros" as TabType, label: "Registros", icon: "list_alt" },
    { id: "alertas" as TabType, label: "Alertas", icon: "warning" },
    { id: "acceso" as TabType, label: "Control de Acceso", icon: "security" },
  ];

  const getStatusBadge = (estado: RecordStatus) => {
    const config = {
      verificado: { variant: "success" as const, icon: "check_circle" },
      pendiente: { variant: "warning" as const, icon: "schedule" },
      marcado: { variant: "danger" as const, icon: "flag" },
    };
    return config[estado];
  };

  const getTypeBadge = (tipo: RecordType) => {
    return tipo === "on-chain"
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
              Panel de Auditoría
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" icon="download">
            Exportar Reporte
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon="logout"
            onClick={() => router.push("/")}
          >
            Salir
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
                <p className="text-2xl font-bold text-foreground">{stats.registrosTotales}</p>
                <p className="text-xs text-foreground-secondary">Registros Totales</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-accent text-2xl">link</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.onChain}</p>
                <p className="text-xs text-foreground-secondary">On-Chain</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-info text-2xl">sync</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.offChain}</p>
                <p className="text-xs text-foreground-secondary">Off-Chain</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-error text-2xl">flag</span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.marcados}</p>
                <p className="text-xs text-foreground-secondary">Marcados</p>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-warning text-2xl">
                notifications_active
              </span>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.alertasActivas}</p>
                <p className="text-xs text-foreground-secondary">Alertas Activas</p>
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
        {activeTab === "registros" && (
          <>
            {/* Audit Records Table */}
            <Card padding="lg">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-foreground-secondary">
                  search
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  Registros de Auditoría
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-light">
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Activo
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Acción
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Fecha/Hora
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Actor
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockAuditRecords.map((record) => {
                      const typeBadge = getTypeBadge(record.tipo);
                      const statusBadge = getStatusBadge(record.estado);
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
                              {record.activo}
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
                              {record.tipo}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary">
                            {record.accion}
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary text-sm">
                            {record.fecha}
                          </td>
                          <td className="py-4 px-4 text-foreground-secondary">
                            {record.actor}
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant={statusBadge.variant} size="sm">
                              <span className="material-symbols-outlined text-[12px] mr-1">
                                {statusBadge.icon}
                              </span>
                              {record.estado.charAt(0).toUpperCase() + record.estado.slice(1)}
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
                      Detalle del Registro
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
                        Activo
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.activo}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Acción
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.accion}</p>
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
                        Fecha y Hora
                      </p>
                      <p className="font-medium text-foreground">{selectedRecord.fecha}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Estado
                      </p>
                      <Badge variant={getStatusBadge(selectedRecord.estado).variant} size="sm">
                        {selectedRecord.estado.charAt(0).toUpperCase() + selectedRecord.estado.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                        Tipo
                      </p>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium",
                          getTypeBadge(selectedRecord.tipo).color
                        )}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {getTypeBadge(selectedRecord.tipo).icon}
                        </span>
                        {selectedRecord.tipo}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-foreground-muted uppercase tracking-wider mb-1">
                      Detalles
                    </p>
                    <p className="text-sm text-foreground-secondary leading-relaxed">
                      {selectedRecord.detalles}
                    </p>
                  </div>
                </div>

                {selectedRecord.transactionHash && (
                  <div className="mt-6 pt-6 border-t border-border-light">
                    <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">
                      Transaction Hash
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

        {activeTab === "alertas" && (
          <Card padding="lg">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-warning">warning</span>
              <h2 className="text-lg font-semibold text-foreground">
                Alertas y Notificaciones
              </h2>
            </div>

            <div className="space-y-4">
              {mockAlerts.map((alert) => {
                const severityConfig = {
                  alta: {
                    icon: "warning",
                    iconBg: "bg-error/10",
                    iconColor: "text-error",
                    badgeBg: "bg-error",
                    badgeText: "text-white",
                    label: "Alta",
                  },
                  media: {
                    icon: "schedule",
                    iconBg: "bg-warning/10",
                    iconColor: "text-warning",
                    badgeBg: "bg-warning",
                    badgeText: "text-white",
                    label: "Media",
                  },
                  baja: {
                    icon: "trending_up",
                    iconBg: "bg-foreground-muted/10",
                    iconColor: "text-foreground-muted",
                    badgeBg: "bg-foreground-muted/20",
                    badgeText: "text-foreground-secondary",
                    label: "Baja",
                  },
                };

                const config = severityConfig[alert.severidad];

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
                              {alert.titulo}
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
                            {alert.resuelto && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
                                <span className="material-symbols-outlined text-[14px]">
                                  check_circle
                                </span>
                                Resuelto
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-foreground-secondary mt-1">
                            {alert.descripcion}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-foreground-muted mt-2">
                            <span className="material-symbols-outlined text-[14px]">
                              apartment
                            </span>
                            <span>{alert.activo}</span>
                            <span className="mx-1">•</span>
                            <span>{alert.fecha}</span>
                          </div>
                        </div>
                      </div>
                      {!alert.resuelto && (
                        <Button variant="secondary" size="sm">
                          Revisar
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {activeTab === "acceso" && (
          <div className="space-y-6">
            {/* Role Permission Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Inversionistas */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-accent text-2xl">
                    group
                  </span>
                  <h3 className="font-semibold text-foreground">Inversionistas</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  Acceso a resumen de inversión y rendimientos
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Portafolio personal</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Rendimientos</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Historial de transacciones</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-error text-[18px]">
                      cancel
                    </span>
                    <span className="text-foreground-secondary">Datos sensibles</span>
                  </div>
                </div>
              </Card>

              {/* Gestores de Activo */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-warning text-2xl">
                    apartment
                  </span>
                  <h3 className="font-semibold text-foreground">Gestores de Activo</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  Acceso a gestión y propuesta de activos
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Propuesta de activos</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Documentación</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Estado de solicitudes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-error text-[18px]">
                      cancel
                    </span>
                    <span className="text-foreground-secondary">Aprobación de inversiones</span>
                  </div>
                </div>
              </Card>

              {/* Auditor */}
              <Card padding="lg">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-accent text-2xl">
                    shield
                  </span>
                  <h3 className="font-semibold text-foreground">Auditor</h3>
                </div>
                <p className="text-sm text-foreground-secondary mb-4">
                  Acceso completo a registros on-chain y off-chain
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Registros completos</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Transacciones blockchain</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Logs del sistema</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">
                      check_circle
                    </span>
                    <span className="text-foreground-secondary">Reportes de auditoría</span>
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
                  Resumen de Accesos
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-accent/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-accent">156</p>
                  <p className="text-sm text-foreground-secondary mt-1">Accesos hoy</p>
                </div>
                <div className="bg-accent/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-accent">42</p>
                  <p className="text-sm text-foreground-secondary mt-1">Usuarios activos</p>
                </div>
                <div className="bg-success/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-success">98%</p>
                  <p className="text-sm text-foreground-secondary mt-1">Accesos autorizados</p>
                </div>
                <div className="bg-warning/5 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-warning">3</p>
                  <p className="text-sm text-foreground-secondary mt-1">Intentos bloqueados</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-sm text-foreground-muted py-4">
          © 2026 Sistema de Auditoría Inmobiliaria. Traceability Engine v2.4.1
        </footer>
      </div>
    </div>
  );
}
