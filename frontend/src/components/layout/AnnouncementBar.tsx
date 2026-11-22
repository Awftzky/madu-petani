import { useEffect, useState } from "react";
import { getCompanyProfile } from "../../services/companyApi";

const AnnouncementBar = () => {
  const [announcementText, setAnnouncementText] = useState(
    () => getCompanyProfile().announcementText || "",
  );

  useEffect(() => {
    const updateAnnouncement = () => {
      setAnnouncementText(getCompanyProfile().announcementText || "");
    };
    const updateAnnouncementFromStorage = (event: StorageEvent) => {
      if (event.key === "madu-petani-company-profile" || event.key === null) {
        updateAnnouncement();
      }
    };

    window.addEventListener("company-profile-updated", updateAnnouncement);
    window.addEventListener("storage", updateAnnouncementFromStorage);

    return () => {
      window.removeEventListener("company-profile-updated", updateAnnouncement);
      window.removeEventListener("storage", updateAnnouncementFromStorage);
    };
  }, []);

  return (
    <div className="bg-brand-forest px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.12em] text-brand-white sm:text-sm">
      <p className="m-0">{announcementText}</p>
    </div>
  );
};

export default AnnouncementBar;
