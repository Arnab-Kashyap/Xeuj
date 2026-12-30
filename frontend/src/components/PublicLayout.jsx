import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

function PublicLayout() {
  return (
    <div className="min-h-screen w-full overflow-x-clip">
      <Navbar />
      <Outlet />
    </div>
  );
}

export default PublicLayout;