import { redirect } from "next/navigation";

export default function Home() {
  // Redirect to investor dashboard by default
  // In a real app, this would check authentication and role
  redirect("/investor");
}
