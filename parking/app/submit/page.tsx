import type { Metadata } from "next";
import SubmitForm from "@/components/submit-form";

export const metadata: Metadata = { title: "Submit a photo" };

export default function Submit() {
  return (
    <>
      <div className="intro">
        <h1>Submit a photo</h1>
        <p>A person checks every photo before it goes up. We cover license plates and faces, and strip the location data your phone saves in the file.</p>
      </div>
      <SubmitForm />
    </>
  );
}
