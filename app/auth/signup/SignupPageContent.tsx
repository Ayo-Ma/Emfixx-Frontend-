"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CountryCode, parsePhoneNumberFromString } from "libphonenumber-js";

import {
  BuildingIcon,
  MailIcon,
  LocateIcon,
  UserIcon,
  CheckCircle,
  Clock,
} from "lucide-react";

import { Country, State } from "country-state-city";
import { Country as PhoneCountry } from "react-phone-number-input";

import RedirectIfAuthenticated from "app/components/auth/RedirectIfAuthenticated";
import AuthLayout from "app/components/layouts/AuthLayout";
import { Button, Checkbox, Input, Loader, Select } from "app/components/ui";
import { PhoneField } from "app/components/ui/form/PhoneField";

import { signupSchema, SignupForm } from "./schema";
import { NIGERIA_LGAS } from "app/data/nigeria-lgas";

export default function SignupPage() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      country: "NG",
      acceptTerms: false,
    },
  });

  /* ---------------- Auto country detection ---------------- */
  useEffect(() => {
    const locale = navigator.language?.split("-")[1];
    if (locale && Country.getCountryByCode(locale)) {
      setValue("country", locale);
    }
  }, [setValue]);

  const country = watch("country");
  const state = watch("state");
  const isNigeria = country === "NG";

  /* ---------------- Submit ---------------- */
  const onSubmit = async (data: SignupForm) => {
    setSubmitting(true);

    const countryCode = country as CountryCode | undefined;

    const adminPhone = parsePhoneNumberFromString(data.adminPhone, {
      defaultCountry: countryCode,
    });

    const username = data.adminFullName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ".");

    const payload = {
      OrgName: data.orgName,
      Orgaddress: `${data.street}, ${data.lga}, ${
        State.getStateByCode(data.state)?.name
      }, ${Country.getCountryByCode(country)?.name}`,
      Orgemail: data.orgEmail,
      username,
      Adminemail: data.adminEmail,
      AdminFullName: data.adminFullName,
      Adminphone: adminPhone?.isValid()
        ? adminPhone.format("E.164")
        : null,
    };

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const resData = await res.json();

    if (!res.ok) {
      setSubmitting(false);
      alert(resData?.message || "Signup failed. Please try again.");
      return;
    }

    reset();              // reset form
    setSubmitting(false);
    setSuccess(true);     // switch to success UI
  };

  /* ---------------- SUCCESS UI ---------------- */
  if (success) {
    return (
      <RedirectIfAuthenticated>
        <AuthLayout title="Signup Successful">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="w-full max-w-md p-8 space-y-5 text-center rounded-2xl">
              <div className="flex justify-center">
                <CheckCircle className="w-20 h-20 text-green-600" />
              </div>

              <h3 className="font-semibold">Signup Successful</h3>

              <p className="text-lg">
                Your account has been created successfully. It is currently
                pending approval by an administrator.
              </p>

              <div className="flex items-center justify-center gap-2 text-sm text-amber-600">
                <Clock className="w-4 h-4" />
                <span>Awaiting approval</span>
              </div>

              <p className="text-sm text-muted-foreground">
                You will receive an email notification will login details once your account has
                been approved.
              </p>

              <div className="pt-4">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-primary text-primary-foreground hover:opacity-90"
                >
                  Go to Login
                </Link>
              </div>
            </div>
          </div>
        </AuthLayout>
      </RedirectIfAuthenticated>
    );
  }

  /* ---------------- FORM UI ---------------- */
  return (
    <RedirectIfAuthenticated>
      <AuthLayout title="Create an Account">
        <div className="relative flex items-center justify-center min-h-screen px-4">
          <div className="w-full p-6 overflow-auto bg-gray-100 rounded-xl">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <h3 className="lg:col-span-2 text-2xl font-semibold text-center text-[#00104c]">
                  Sign Up Your Organization
                </h3>

                {/* Admin */}
                <div className="space-y-4">
                  <Input
                    label="Admin Full Name"
                    placeholder="Admin Full Name"
                    icon={<UserIcon />}
                    {...register("adminFullName")}
                    error={errors.adminFullName?.message}
                  />

                  <Input
                    label="Admin Email"
                    placeholder="Admin email"
                    icon={<MailIcon />}
                    {...register("adminEmail")}
                    error={errors.adminEmail?.message}
                  />

                  <PhoneField<SignupForm>
                    name="adminPhone"
                    control={control}
                    defaultCountry={country as PhoneCountry}
                    error={errors.adminPhone?.message}
                  />
                </div>

                {/* Organization */}
                <div className="space-y-4">
                  <Input
                    label="Organization Name"
                    placeholder="Organization name"
                    icon={<BuildingIcon />}
                    {...register("orgName")}
                    error={errors.orgName?.message}
                  />

                  <Input
                    label="Organization Email"
                    placeholder="Organization email"
                    icon={<MailIcon />}
                    {...register("orgEmail")}
                    error={errors.orgEmail?.message}
                  />

                  <Input
                    label="Organization Address"
                    placeholder="Street address"
                    icon={<LocateIcon />}
                    {...register("street")}
                    error={errors.street?.message}
                  />
                </div>
              </div>

              <div className="mt-4 space-y-4">
                <Select
                  label="Country"
                  value={country}
                  options={Country.getAllCountries().map((c) => ({
                    value: c.isoCode,
                    label: c.name,
                  }))}
                  onChange={(e) => {
                    setValue("country", e.target.value);
                    setValue("state", "");
                    setValue("lga", "");
                  }}
                />

                <Select
                  label="State"
                  value={state}
                  disabled={!country}
                  options={State.getStatesOfCountry(country).map((s) => ({
                    value: s.isoCode,
                    label: s.name,
                  }))}
                  onChange={(e) => {
                    setValue("state", e.target.value);
                    setValue("lga", "");
                  }}
                />

                <Select
                  label="LGA"
                  value={watch("lga")}
                  disabled={!state}
                  options={
                    isNigeria && NIGERIA_LGAS[state]
                      ? NIGERIA_LGAS[state]
                      : []
                  }
                  onChange={(e) => setValue("lga", e.target.value)}
                />
              </div>

              <div className="flex items-start gap-3 mt-6">
                <Checkbox
                  {...register("acceptTerms")}
                  className="mt-1"
                />

                <p className="text-sm leading-relaxed text-muted-foreground">
                  I confirm that I have read, understood, and agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium underline hover:text-primary"
                    target="_blank"
                  >
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-medium underline hover:text-primary"
                    target="_blank"
                  >
                    Privacy Policy
                  </Link>
                  . I understand that my account may require administrative approval before I can access the platform.
                </p>
              </div>

              <Button
            variant="primaryRound"
            className="w-full mt-6"
            disabled={submitting}
          >
            {submitting ? "Creating account…" : "Sign Up"}
          </Button>

          <p className="mt-4 text-center text-gray-500">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-bold cus-text-primary hover:underline"
              >
                Login
              </Link>
            </p>
            </form>
          </div>

          {submitting && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
              <Loader size={80} />
            </div>
          )}
        </div>
      </AuthLayout>
    </RedirectIfAuthenticated>
  );
}