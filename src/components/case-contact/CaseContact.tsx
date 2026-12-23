import { ContactActions } from "@/components/contact-actions/ContactActions";

// The end of every case, the same everywhere.
export function CaseContact() {
  return (
    <section className="case-contact" aria-labelledby="case-contact-heading">
      <h2 id="case-contact-heading">Связаться со&nbsp;мной</h2>
      <ContactActions />
    </section>
  );
}
