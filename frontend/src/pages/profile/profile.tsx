import { useState, useEffect } from "react";
import {
  Typography, Paper, Box, TextField, Button,
  Switch, FormControlLabel, Skeleton, Alert,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Formik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import PageWrapper from "@/components/layouts/page-wrapper";
import { useAuth } from "@/context/use-auth";
import { updateProfileApi, updateEmailPreferencesApi, getProfileApi, getEmailPreferencesApi, toggle2faApi } from "@/api/auth-api";

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: getProfileApi,
    staleTime: 0,
    refetchOnMount: true,
  });

  const emailPrefsQuery = useQuery({
    queryKey: ["email-preferences"],
    queryFn: getEmailPreferencesApi,
    staleTime: 0,
    refetchOnMount: true,
  });

  useEffect(() => {
    if (emailPrefsQuery.data) {
      setEmailNotifications(emailPrefsQuery.data.emailNotifications);
    }
  }, [emailPrefsQuery.data]);

  const profileData = profileQuery.data;

  const profileMutation = useMutation({
    mutationFn: updateProfileApi,
    onSuccess: (data) => {
      updateProfile(data);
      toast.info(t("profileUpdated"));
    },
    onError: () => toast.error(t("failedToUpdateProfile")),
  });

  const emailPrefsMutation = useMutation({
    mutationFn: updateEmailPreferencesApi,
    onSuccess: () => toast.info(t("emailPreferencesUpdated")),
    onError: () => {
      toast.error(t("failedToUpdateEmailPreferences"));
      setEmailNotifications((prev) => !prev);
    },
  });

  const toggle2faMutation = useMutation({
    mutationFn: toggle2faApi,
    onSuccess: (_, enabled) => {
      updateProfile({ ...user, is2faEnabled: enabled } as any);
      toast.info(enabled ? t("twoFactorEnabled") : t("twoFactorDisabled"));
    },
    onError: () => toast.error(t("failedToUpdate2fa")),
  });

  const handleEmailToggle = (_: unknown, checked: boolean) => {
    setEmailNotifications(checked);
    emailPrefsMutation.mutate({ emailNotifications: checked });
  };

  return (
    <PageWrapper>
      <Paper variant="outlined" sx={{ borderRadius: 2, p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 3 }}>{t("Profile")}</Typography>

        {profileMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>{t("failedToUpdateProfile")}</Alert>
        )}

        {profileQuery.isLoading ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 448 }}>
            {[1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={56} />)}
          </Box>
        ) : (
          <Formik
            enableReinitialize
            initialValues={{
              email: profileData?.email || user?.email || "",
              name: profileData?.name || user?.name || "",
            }}
            validationSchema={Yup.object({
              email: Yup.string().email(t("invalidEmail")).required(t("required")),
              name: Yup.string(),
            })}
            onSubmit={(values) => profileMutation.mutate(values)}
          >
            {({ handleSubmit, handleChange, values, errors, touched, dirty }) => (
              <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 448 }}>
                <TextField fullWidth label={t("email")} name="email" value={values.email} onChange={handleChange} error={touched.email && !!errors.email} helperText={touched.email && typeof errors.email === "string" ? errors.email : undefined} />
                <TextField fullWidth label={t("name")} name="name" value={values.name} onChange={handleChange} error={touched.name && !!errors.name} helperText={touched.name && typeof errors.name === "string" ? errors.name : undefined} />

                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button type="submit" variant="contained" disabled={!dirty || profileMutation.isPending}>
                    {profileMutation.isPending ? t("saving") : t("save")}
                  </Button>
                </Box>
              </Box>
            )}
          </Formik>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>{t("emailPreferences")}</Typography>
        {emailPrefsQuery.isLoading ? (
          <Skeleton width={280} height={40} />
        ) : (
          <FormControlLabel
            control={
              <Switch
                checked={emailNotifications}
                onChange={handleEmailToggle}
                disabled={emailPrefsMutation.isPending}
              />
            }
            label={t("receiveEmailNotifications")}
          />
        )}
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: 2, p: 3, mt: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>{t("twoFactorAuth")}</Typography>
        <FormControlLabel
          control={
            <Switch
              checked={user?.is2faEnabled ?? false}
              onChange={(_, checked) => {
                toggle2faMutation.mutate(checked);
              }}
              disabled={toggle2faMutation.isPending}
            />
          }
          label={t("requireOtp")}
        />
        {toggle2faMutation.isError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {(toggle2faMutation.error as any)?.response?.data?.message || t("failedToUpdate2faSetting")}
          </Alert>
        )}
      </Paper>
    </PageWrapper>
  );
}
