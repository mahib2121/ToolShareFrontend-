import RenterRegistrationForm from "@/components/authForm/RenterRegistrationForm";

const RenterRegistrationPage = () => {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-5 py-12 text-ink sm:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] blueprint-grid" />

      <div className="relative flex w-full justify-center">
        <RenterRegistrationForm />
      </div>
    </main>
  );
};

export default RenterRegistrationPage;
