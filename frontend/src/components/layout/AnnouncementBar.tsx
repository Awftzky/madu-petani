import { useCompany } from "../../providers/CompanyProvider";

const AnnouncementBar = () => {
  const { company } = useCompany();

  if (!company?.announcementText) return null;

  return (
    <div className="bg-brand-forest px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.12em] text-brand-white sm:text-sm">
      <p className="m-0">{company?.announcementText}</p>
    </div>
  );
};

export default AnnouncementBar;
