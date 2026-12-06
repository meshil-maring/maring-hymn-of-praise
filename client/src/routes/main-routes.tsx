import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

const Home = lazy(() => import("../pages/home/Home"));
const Signup = lazy(() => import("../pages/auth/Signup"));
const Login = lazy(() => import("../pages/auth/Login"));
const Verification = lazy(() => import("../pages/auth/Verification"));
const Song = lazy(() => import("../pages/song/SongMain"));
const EditSong = lazy(() => import("../pages/song/EditSong"));
const ContributeHistory = lazy(
  () => import("../pages/contribute/ContributeHistory")
);
const ContributeSubmit = lazy(
  () => import("../pages/contribute/ContributeSubmit")
);
const Updates = lazy(() => import("../pages/updates/Updates"));
const Contributors = lazy(() => import("../pages/contributors/Contributors"));
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminSongs = lazy(() => import("../pages/admin/AdminSongs"));
const AdminSongEdit = lazy(() => import("../pages/admin/AdminSongEdit"));
const AdminContributions = lazy(
  () => import("../pages/admin/AdminContributions")
);

function MainRoutes() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-center" role="status">
          Loading...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verification" element={<Verification />} />
        <Route path="/home" element={<Home />} />
        <Route path="/song/:id" element={<Song />} />
        <Route path="/song/edit/:id" element={<EditSong />} />
        <Route path="/contribute" element={<ContributeHistory />} />
        <Route path="/contribute/submit" element={<ContributeSubmit />} />
        <Route path="/updates" element={<Updates />} />
        <Route path="/contributors" element={<Contributors />} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/songs" element={<AdminSongs />} />
        <Route path="/admin/songs/edit/:id" element={<AdminSongEdit />} />
        <Route path="/admin/contributions" element={<AdminContributions />} />
      </Routes>
    </Suspense>
  );
}

export default MainRoutes;
