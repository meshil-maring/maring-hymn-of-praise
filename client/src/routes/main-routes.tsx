import { Routes, Route } from "react-router-dom";
import Home from "../pages/home/Home";
import Signup from "../pages/auth/Signup";
import Login from "../pages/auth/Login";
import Verification from "../pages/auth/Verification";
import Song from "../pages/song/SongMain";
import EditSong from "../pages/song/EditSong";
import ContributeHistory from "../pages/contribute/ContributeHistory";
import ContributeSubmit from "../pages/contribute/ContributeSubmit";
import Updates from "../pages/updates/Updates";
import Contributors from "../pages/contributors/Contributors";
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminSongs from "../pages/admin/AdminSongs";
import AdminSongEdit from "../pages/admin/AdminSongEdit";
import AdminContributions from "../pages/admin/AdminContributions";

function MainRoutes() {
  return (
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
  );
}

export default MainRoutes;
