"use client";

type Props = { name: string; value: string; message: string; children: React.ReactNode };

export default function ConfirmButton({ message, children, ...rest }: Props) {
  return (
    <button {...rest} className="quiet" formNoValidate onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
