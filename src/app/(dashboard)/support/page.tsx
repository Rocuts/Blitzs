"use client";

import { useState } from "react";
import { Header } from "@/components/layout";
import { Card, CardHeader, CardContent, Button, Input, Badge, useToast } from "@/components/ui";
import { currentUser } from "@/data";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    question: "How do I track my investments?",
    answer:
      "Navigate to your Dashboard to see real-time portfolio performance. You can view detailed metrics, ROI calculations, and historical data for each investment.",
  },
  {
    question: "What is the KYC verification process?",
    answer:
      "KYC (Know Your Customer) verification requires uploading a government-issued ID and completing biometric verification. This ensures compliance with financial regulations and protects all users.",
  },
  {
    question: "How does blockchain traceability work?",
    answer:
      "Every investment milestone is recorded on-chain as an immutable record. You can view the audit trail for any investment, including timestamps and transaction hashes.",
  },
  {
    question: "What are the different user roles?",
    answer:
      "CapitalInvest supports four roles: Investors (track portfolios), Asset Managers (submit opportunities), Committee Members (review proposals), and Auditors (access audit trails).",
  },
  {
    question: "How is my data secured?",
    answer:
      "We use end-to-end encryption for all sensitive data, two-factor authentication, and blockchain-based record keeping for immutable audit trails.",
  },
];

export default function SupportPage() {
  const { success, info } = useToast();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitTicket = async () => {
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      info("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    success("Ticket submitted", "We'll respond within 24 hours");
    setTicketSubject("");
    setTicketMessage("");
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen">
      <Header
        title="Support Center"
        subtitle="Get help with your account and investments"
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        breadcrumbs={[{ label: "Support" }]}
      />

      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Quick Links */}
          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info("Documentation", "Opening documentation...")}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-accent text-[24px]">
                  menu_book
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">Documentation</h3>
                <p className="text-sm text-foreground-secondary">
                  Browse guides & tutorials
                </p>
              </div>
            </div>
          </Card>

          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info("API Reference", "Opening API docs...")}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-success text-[24px]">
                  code
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">API Reference</h3>
                <p className="text-sm text-foreground-secondary">
                  Integration documentation
                </p>
              </div>
            </div>
          </Card>

          <Card
            padding="md"
            hover
            className="cursor-pointer"
            onClick={() => info("Status", "All systems operational")}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-warning text-[24px]">
                  monitor_heart
                </span>
              </div>
              <div>
                <h3 className="font-medium text-foreground">System Status</h3>
                <p className="text-sm text-foreground-secondary">
                  Check service health
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* FAQ Section */}
          <Card padding="lg">
            <CardHeader
              title="Frequently Asked Questions"
              description="Quick answers to common questions"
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
              title="Submit a Ticket"
              description="Can't find what you're looking for? Send us a message"
            />
            <CardContent className="space-y-4 mt-4">
              <Input
                label="Subject"
                placeholder="Brief description of your issue"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
              />

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Message
                </label>
                <textarea
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe your issue in detail..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-lg bg-background-tertiary border border-border-light text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground-muted">
                  We typically respond within 24 hours
                </p>
                <Button
                  onClick={handleSubmitTicket}
                  loading={isSubmitting}
                  icon="send"
                >
                  Submit Ticket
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
                    Need immediate assistance?
                  </h3>
                  <p className="text-sm text-foreground-secondary">
                    Our support team is available 24/7
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="success" icon="check_circle">
                  Online
                </Badge>
                <Button
                  variant="secondary"
                  onClick={() => info("Live Chat", "Starting live chat...")}
                >
                  Start Live Chat
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
