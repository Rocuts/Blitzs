"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button, Card, Badge, useToast } from "@/components/ui";
import { StepProgress } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";
import { kycApi } from "@/services";
import { createClient } from "@/lib/supabase/client";

type VerificationStep = "document" | "biometric" | "review" | "complete";

interface VerificationStatus {
  documentUploaded: boolean;
  documentVerified: boolean;
  biometricCaptured: boolean;
  biometricVerified: boolean;
  amlPassed: boolean;
}

export default function VerifyPage() {
  const router = useRouter();
  const t = useTranslations("verify");
  const tRoles = useTranslations("roles");
  const tCommon = useTranslations("common");
  const { success, error: showError, info } = useToast();

  const VERIFICATION_STEPS = [
    { id: 1, title: t("identityUpload"), description: t("governmentId") },
    { id: 2, title: t("amlScreening"), description: t("backgroundCheck") },
    { id: 3, title: t("roleAssignment"), description: t("accessLevel") },
    { id: 4, title: t("accessGranted"), description: t("complete") },
  ];
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentStep, setCurrentStep] = useState<VerificationStep>("document");
  const [isUploading, setIsUploading] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<VerificationStatus>({
    documentUploaded: false,
    documentVerified: false,
    biometricCaptured: false,
    biometricVerified: false,
    amlPassed: false,
  });

  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [userRole, setUserRole] = useState<string>("investor");

  // Helper function to get dashboard path based on role
  const getDashboardPath = (role: string): string => {
    const paths: Record<string, string> = {
      investor: "/investor",
      asset_manager: "/manager",
      committee: "/committee",
      auditor: "/auditor",
    };
    return paths[role] || "/investor";
  };

  // Check authentication on mount and fetch user role
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        showError(t("authRequired"), t("pleaseRegisterFirst"));
        router.push("/register");
        return;
      }

      // Fetch user role from profile
      type ProfileRole = { role: string };
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single<ProfileRole>();

      if (profile?.role) {
        setUserRole(profile.role);
      }

      setIsCheckingAuth(false);
    };

    checkAuth();
  }, [router, showError]);

  // Handle file upload
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      showError(t("fileTooLarge"), t("uploadSmallerFile"));
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      showError(t("invalidFileType"), t("uploadJpgPngPdf"));
      return;
    }

    setIsUploading(true);
    info(t("uploadingDocument"), t("pleaseWaitProcessing"));

    try {
      const response = await kycApi.uploadDocument(file, "national_id");

      if (response.success) {
        setUploadedFile({
          name: file.name,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        });
        setStatus((prev) => ({ ...prev, documentUploaded: true }));
        setCurrentStep("biometric");
        success(t("documentUploaded"), t("idUploadedSuccessfully"));
      } else {
        showError(t("uploadFailed"), response.error?.message || tCommon("retry"));
      }
    } catch {
      showError(t("uploadFailed"), t("unexpectedCameraError"));
    } finally {
      setIsUploading(false);
    }
  };

  // Start camera for biometric capture
  const startCamera = useCallback(async () => {
    try {
      // Use ideal constraints instead of exact to support more devices
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
      });
      streamRef.current = stream;
      // First activate camera to render the video element
      setCameraActive(true);
    } catch (error) {
      const err = error as Error;
      // Provide specific error messages based on error type
      if (err.name === "NotAllowedError") {
        showError(t("cameraAccessDenied"), t("allowCameraAccess"));
      } else if (err.name === "NotFoundError") {
        showError(t("noCameraFound"), t("connectCameraDevice"));
      } else if (err.name === "OverconstrainedError") {
        showError(t("cameraNotCompatible"), t("tryCameraSettings"));
      } else if (err.name === "NotSupportedError") {
        showError(t("browserNotSupported"), t("useSupportedBrowser"));
      } else {
        showError(t("cameraError"), t("unexpectedCameraError"));
      }
    }
  }, [showError, t]);

  // Attach stream to video element after it renders
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      const video = videoRef.current;
      const stream = streamRef.current;

      // Set up event listeners for video ready state
      const handleVideoReady = () => {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          setVideoReady(true);
        }
      };

      video.addEventListener("loadeddata", handleVideoReady);
      video.addEventListener("canplay", handleVideoReady);
      video.addEventListener("playing", handleVideoReady);

      // Assign stream to video element
      video.srcObject = stream;

      // Attempt to play
      video.play().catch((playError) => {
        if (playError.name === "NotAllowedError") {
          showError(t("autoplayBlocked"), t("clickVideoToStart"));
        }
      });

      return () => {
        video.removeEventListener("loadeddata", handleVideoReady);
        video.removeEventListener("canplay", handleVideoReady);
        video.removeEventListener("playing", handleVideoReady);
      };
    }
  }, [cameraActive, showError]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setVideoReady(false);
  }, []);

  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Capture biometric
  const handleCaptureBiometric = async () => {
    if (!videoRef.current) return;

    // Ensure video is ready
    const videoWidth = videoRef.current.videoWidth;
    const videoHeight = videoRef.current.videoHeight;

    if (!videoWidth || !videoHeight) {
      showError(t("cameraNotReady"), t("waitAndTryAgain"));
      return;
    }

    setIsCapturing(true);
    info(t("processingBiometric"), t("mayTakeFewSeconds"));

    // Create a canvas to capture the frame
    const canvas = document.createElement("canvas");
    canvas.width = videoWidth;
    canvas.height = videoHeight;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);

    // Convert to blob
    canvas.toBlob(async (blob) => {
      if (!blob) {
        showError(t("captureFailed"), tCommon("retry"));
        setIsCapturing(false);
        return;
      }

      const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });

      try {
        const response = await kycApi.submitBiometric(file);

        if (response.success && response.data?.verified) {
          setStatus((prev) => ({
            ...prev,
            biometricCaptured: true,
            biometricVerified: true,
          }));
          stopCamera();
          success(
            t("biometricVerified"),
            `${t("confidence")}: ${((response.data.confidence || 0) * 100).toFixed(0)}%`
          );
          setCurrentStep("review");
        } else {
          showError(t("verificationFailed"), t("ensureGoodLighting"));
        }
      } catch {
        showError(t("verificationFailed"), t("unexpectedCameraError"));
      } finally {
        setIsCapturing(false);
      }
    }, "image/jpeg");
  };

  // Submit for final review
  const handleSubmitForReview = async () => {
    try {
      info(t("submittingForReview"));
      const response = await kycApi.submitForReview();

      if (response.success) {
        setStatus((prev) => ({ ...prev, amlPassed: true }));
        setCurrentStep("complete");
        success(t("verificationComplete"), t("identityVerified"));
      } else {
        showError(t("submissionFailed"), tCommon("retry"));
      }
    } catch {
      showError(t("submissionFailed"), t("unexpectedCameraError"));
    }
  };

  // Get current step number for progress
  const getStepNumber = () => {
    switch (currentStep) {
      case "document":
        return 1;
      case "biometric":
        return 2;
      case "review":
        return 3;
      case "complete":
        return 4;
      default:
        return 1;
    }
  };

  // Show loading state while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground-secondary">{t("verifyingSession")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Mobile Logo */}
      <div className="flex items-center gap-3 mb-6 lg:hidden">
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-[24px]">
            account_balance
          </span>
        </div>
        <span className="font-display font-bold text-xl text-foreground">
          BLITZS
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-accent text-sm font-bold uppercase tracking-wider mb-2">
            <span className="material-symbols-outlined text-[16px]">
              lock_person
            </span>
            {t("secureProtocol")}
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">
            {t("identityVerification")}
          </h1>
          <p className="text-foreground-secondary text-sm mt-1">
            {t("completeKycRequirements")}
          </p>
        </div>
        <Badge variant="info" icon="encrypted" className="self-start sm:self-auto">
          {t("endToEndEncrypted")}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Main Verification Flow */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Document Upload */}
          <Card padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                    status.documentUploaded
                      ? "bg-success text-white"
                      : currentStep === "document"
                      ? "bg-accent text-white"
                      : "bg-background-tertiary text-foreground-muted"
                  )}
                >
                  {status.documentUploaded ? (
                    <span className="material-symbols-outlined text-[18px]">
                      check
                    </span>
                  ) : (
                    "1"
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  {t("governmentIdUpload")}
                </h3>
              </div>
              <span className="text-xs text-foreground-muted ml-11 sm:ml-0">
                {t("supportedFormats")}
              </span>
            </div>

            {!uploadedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-xl p-6 sm:p-8 lg:p-12 text-center cursor-pointer transition-all",
                  "hover:border-accent/50 hover:bg-accent/5",
                  isUploading
                    ? "border-accent bg-accent/5"
                    : "border-border-light"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-background-tertiary flex items-center justify-center mx-auto mb-4">
                  <span
                    className={cn(
                      "material-symbols-outlined text-[24px] sm:text-[32px]",
                      isUploading
                        ? "text-accent animate-pulse"
                        : "text-foreground-muted"
                    )}
                  >
                    {isUploading ? "hourglass_empty" : "cloud_upload"}
                  </span>
                </div>
                <p className="text-foreground font-medium mb-1">
                  {isUploading
                    ? t("uploading")
                    : t("dragDropPassport")}
                </p>
                <p className="text-sm text-foreground-secondary">
                  {t("clickToBrowse")}
                </p>
                {!isUploading && (
                  <Button className="mt-4" variant="primary" size="sm">
                    {t("selectFile")}
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 rounded-lg bg-success/10 border border-success/20">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-success text-[24px]">
                    description
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-foreground-muted">
                      {uploadedFile.size}
                    </p>
                  </div>
                </div>
                <Badge variant="success" icon="check_circle">
                  {t("uploaded")}
                </Badge>
              </div>
            )}
          </Card>

          {/* Step 2: Biometric Verification */}
          <Card padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                    status.biometricVerified
                      ? "bg-success text-white"
                      : currentStep === "biometric"
                      ? "bg-accent text-white"
                      : "bg-background-tertiary text-foreground-muted"
                  )}
                >
                  {status.biometricVerified ? (
                    <span className="material-symbols-outlined text-[18px]">
                      check
                    </span>
                  ) : (
                    "2"
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  {t("biometricVerification")}
                </h3>
              </div>
              {cameraActive && (
                <div className="flex items-center gap-2 ml-11 sm:ml-0">
                  <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
                  <span className="text-xs font-medium text-foreground">
                    {t("cameraActive")}
                  </span>
                </div>
              )}
            </div>

            <div
              className={cn(
                "relative aspect-video rounded-xl overflow-hidden",
                "bg-background-tertiary border border-border-light"
              )}
            >
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Face guide overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 border-2 border-accent/50 rounded-full flex items-center justify-center">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-accent/50 animate-[scan_2s_ease-in-out_infinite]" />
                    </div>
                  </div>
                  {/* Scan lines effect */}
                  <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px]" />
                </>
              ) : status.biometricVerified ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-success text-[40px]">
                      face
                    </span>
                  </div>
                  <p className="text-foreground font-medium">
                    {t("biometricVerified")}
                  </p>
                  <p className="text-sm text-foreground-secondary mt-1">
                    {t("livenessCheckPassed")}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-4 sm:p-8">
                  <span className="material-symbols-outlined text-[48px] sm:text-[64px] text-foreground-muted/30 mb-3 sm:mb-4">
                    face
                  </span>
                  <p className="text-foreground-secondary text-center text-sm sm:text-base mb-3 sm:mb-4">
                    {t("positionFace")}
                  </p>
                  <Button
                    onClick={() => {
                      setCurrentStep("biometric");
                      startCamera();
                    }}
                    disabled={!status.documentUploaded}
                    icon="videocam"
                  >
                    {t("startCamera")}
                  </Button>
                </div>
              )}

              {cameraActive && (
                <div className="absolute bottom-2 sm:bottom-4 left-2 right-2 sm:left-0 sm:right-0 flex justify-center gap-2 sm:gap-3 flex-wrap">
                  <Button
                    variant="secondary"
                    onClick={stopCamera}
                    icon="videocam_off"
                    size="sm"
                    className="sm:h-10 sm:px-4 sm:text-sm"
                  >
                    {tCommon("cancel")}
                  </Button>
                  <Button
                    onClick={handleCaptureBiometric}
                    loading={isCapturing}
                    disabled={!videoReady}
                    icon="camera"
                    size="sm"
                    className="sm:h-10 sm:px-4 sm:text-sm"
                  >
                    {videoReady ? t("capture") : t("loadingCamera")}
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Actions */}
          {currentStep === "review" && (
            <Card padding="lg" className="bg-accent/5 border-accent/20">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-accent text-[24px]">
                      verified_user
                    </span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-foreground">
                      {t("readyForReview")}
                    </h4>
                    <p className="text-sm text-foreground-secondary">
                      {t("docsAndBiometricsVerified")}
                    </p>
                  </div>
                </div>
                <Button onClick={handleSubmitForReview} icon="send" className="w-full sm:w-auto">
                  {t("submitForReview")}
                </Button>
              </div>
            </Card>
          )}

          {currentStep === "complete" && (
            <Card padding="lg" className="bg-success/5 border-success/20">
              <div className="text-center py-8">
                <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-success text-[40px]">
                    check_circle
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {t("verificationComplete")}
                </h3>
                <p className="text-foreground-secondary mb-6">
                  {t("identityVerified")}
                </p>
                <Button
                  onClick={() => router.push(getDashboardPath(userRole))}
                  icon="arrow_forward"
                >
                  {t("continueToDashboard")}
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Status & Info */}
        <div className="space-y-4 lg:space-y-6">
          {/* Verification Ledger */}
          <Card padding="md" className="lg:p-8">
            <h4 className="font-bold text-foreground mb-4 pb-3 border-b border-border-light">
              {t("verificationLedger")}
            </h4>
            <StepProgress
              currentStep={getStepNumber()}
              totalSteps={4}
              steps={VERIFICATION_STEPS}
              vertical
            />
          </Card>

          {/* Projected Role Card */}
          <Card padding="md" className="lg:p-8 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/10 blur-[50px] rounded-full" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-foreground-muted uppercase tracking-wider">
                {t("projectedRole")}
              </span>
              <span className="material-symbols-outlined text-foreground-muted">
                {currentStep === "complete" ? "lock_open" : "lock"}
              </span>
            </div>

            {currentStep === "complete" ? (
              <div>
                <h3 className="text-2xl font-bold text-foreground">{tRoles(userRole === "asset_manager" ? "assetManager" : userRole)}</h3>
                <p className="text-sm text-foreground-secondary mt-1">
                  {t("fullPlatformAccess")}
                </p>
                <div className="mt-4 pt-4 border-t border-border-light flex items-center justify-between text-sm">
                  <span className="text-foreground-muted">{t("accessLevel")}</span>
                  <Badge variant="success">Level 3</Badge>
                </div>
              </div>
            ) : (
              <>
                <div className="filter blur-sm select-none opacity-50 mb-4">
                  <div className="h-8 w-3/4 bg-background-tertiary rounded animate-pulse" />
                  <div className="h-4 w-1/2 bg-background-tertiary rounded animate-pulse mt-2" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full border border-border-light text-xs font-medium flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">
                      hourglass_empty
                    </span>
                    {t("awaitingVerification")}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border-light flex items-center justify-between text-sm text-foreground-muted">
                  <span>{t("accessLevel")}</span>
                  <span className="font-mono">{t("tbd")}</span>
                </div>
              </>
            )}
          </Card>

          {/* Help Card */}
          <Card padding="md" className="bg-accent/5 border-accent/20">
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-accent shrink-0">
                info
              </span>
              <p className="text-sm text-foreground-secondary">
                {t("helpInfoText")}
              </p>
            </div>
          </Card>
        </div>
      </div>

      <style jsx>{`
        @keyframes scan {
          0% {
            top: 0%;
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            top: 100%;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
