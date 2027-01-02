import { ButtonLink, PageHeader } from "@/components/ui";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHeader sky="moon" scene="products" ali
      title="This page doesn’t exist"
      lede="The link may be old, or the address may have a typo in it. Search is at the top of the page."
      actions={
        <>
          <ButtonLink href="/" primary>
            Home
          </ButtonLink>
          <ButtonLink href="/missions">Projects</ButtonLink>
        </>
      }
    />
  );
}
