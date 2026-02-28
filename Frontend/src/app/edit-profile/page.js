import { Suspense } from "react";
import EditProfile from "@/components/user-dashboard/EditProfile";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditProfile />
    </Suspense>
  );
}