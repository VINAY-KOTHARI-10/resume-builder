import type { Metadata } from "next";
import { SITE_NAME } from "@resume-builder/config/site";

export const metadata: Metadata = {
  title: `Editor | ${SITE_NAME}`,
  description: "Build professional resume in one go <3",
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div>{children}</div>;
}
