import { redirect } from "next/navigation";
import { WELCOME_PAGE_ID } from "@/lib/types";

export default function Home() {
  redirect(`/workspace/${WELCOME_PAGE_ID}`);
}
