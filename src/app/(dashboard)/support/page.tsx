"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/layout";
import { Card, CardHeader, CardContent, Button, Input, Badge, useToast } from "@/components/ui";
import { useAuth } from "@/components/providers";
import { cn } from "@/lib/utils";

export default function SupportPage() {
  const { profile } = useAuth();
  const { success, info } = useToast();
  const t = useTranslations("support");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const FAQ_ITEMS = [
    { question: t("faqQ1"), answer: t("faqA1") },
    { question: t("faqQ2"), answer: t("faqA2") },
    { question: t("faqQ3"), answer: t("faqA3") },
    { question: t("faqQ4"), answer: t("faqA4") },
    { question: t("faqQ5"), answer: t("faqA5") },
  ];

  const handleSubmitTicket = async () => {
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      info(t("fillAllFields"));
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    success(t("ticketSubmitted"), t("ticketSubmittedDesc"));
    setTicketSubject("");
    setTicketMessage("");
    setIsSubmitting(false);
  };

  const userName = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : "User";

  return (
    <div className="min-h-screen">
      <Header
        title={t("title")}
        subtitle={t("subtitle")}
        userName={userName}
        breadcrumbs={[{ label: t("breadcrumb") }]}
      />

      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Quick Links */}
          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info(t("documentation"), t("openingDocs"))}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-accent text-[24px]">
                  menu_book
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">{t("documentation")}</h3>
                <p className="text-sm text-foreground-secondary">
                  {t("browseGuides")}
                </p>
              </div>
            </div>
          </Card>

          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info(t("apiReference"), t("openingApiDocs"))}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-success text-[24px]">
                  code
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">{t("apiReference")}</h3>
                <p className="text-sm text-foreground-secondary">
                  {t("integrationDocs")}
                </p>
              </div>
            </div>
          </Card>

          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info(t("systemStatus"), t("allSystemsOperational"))}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-warning text-[24px]">
                  monitor_heart
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">{t("systemStatus")}</h3>
                <p className="text-sm text-foreground-secondary">
                  {t("checkServiceHealth")}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* FAQ Section */}
          <Card padding="lg">
            <CardHeader
              title={t("faqTitle")}
              description={t("faqSubtitle")}
            />
            <CardContent className="mt-4">
              <div className="space-y-2">
                {FAQ_ITEMS.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border-light overflow-hidden"
                  >
                    <button
                      onClick={() =>
                        setExpandedFaq(expandedFaq === index ? null : index)
                      }
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-background-tertiary transition-colors"
                      aria-expanded={expandedFaq === index}
                    >
                      <span className="font-medium text-foreground">
                        {item.question}
                      </span>
                      <span
                        className={cn(
                          "material-symbols-outlined text-foreground-muted transition-transform",
                          expandedFaq === index && "rotate-180"
                        )}
                      >
                        expand_more
                      </span>
                    </button>
                    {expandedFaq === index && (
                      <div className="px-4 pb-4 text-sm text-foreground-secondary animate-slide-up">
                        {item.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Contact Form */}
          <Card padding="lg">
            <CardHeader
              title={t("submitTicketTitle")}
              description={t("submitTicketSubtitle")}
            />
            <CardContent className="space-y-4 mt-4">
              <Input
                label={t("subject")}
                placeholder={t("subjectPlaceholder")}
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
              />

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("message")}
                </label>
                <textarea
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder={t("messagePlaceholder")}
                  rows={5}
                  className="w-full px-4 py-3 rounded-lg bg-background-tertiary border border-border-light text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground-muted">
                  {t("responseSLA")}
                </p>
                <Button
                  onClick={handleSubmitTicket}
                  loading={isSubmitting}
                  icon="send"
                >
                  {t("submitTicketButton")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card padding="lg" className="bg-accent/5 border-accent/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-accent text-[24px]">
                    headset_mic
                  </span>
                </div>
                <div>
                  <h3 className="font-medium text-foreground">
                    {t("needImmediateAssistance")}
                  </h3>
                  <p className="text-sm text-foreground-secondary">
                    {t("supportAvailable")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="success" icon="check_circle">
                  {t("online")}
                </Badge>
                <Button
                  variant="secondary"
                  onClick={() => info(t("startLiveChat"), t("startingLiveChat"))}
                >
                  {t("startLiveChat")}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
