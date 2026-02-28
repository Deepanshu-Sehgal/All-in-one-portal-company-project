import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import user from "../Assets/Images/blank.png";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../redux/slices/AdminDetails";
import { BASE_URL_USER, IMAGE_URL, USER_DETAILS } from "../API";
import { toast } from "react-toastify";
import axios from "axios";

function Header() {
  const token = localStorage.getItem("token");
  const [isLoading, setIsLoading] = useState(false);
  const [userDetail, setUserDetail] = useState(null);
  const dispatch = useDispatch();
  const userStateDetail = useSelector((state) => state.user.user);

  useEffect(() => {
    getDetail();
  }, []);

  const getDetail = async () => {
    try {
      setIsLoading(true);

      const headers = { Token: token };
      const response = await axios.get(BASE_URL_USER + USER_DETAILS, {
        headers,
      });

      if (response.data.code === 200 && response.data.status === true) {
        const userDetail = response.data.data;
        console.log(userDetail);
        setUserDetail(userDetail);
        dispatch(setUser(userDetail));
      } else {
        toast.error("Failed to fetch user details");
      }
    } catch (error) {
      if (error.response && error.response.data) {
        const errorMessage = error.response || "An error occurred";
        toast.error(errorMessage);
      } else {
        toast.error("An error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const userInitial = userStateDetail?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <nav className="dashboard_header navbar navbar-expand-lg navbar-admin">
      <div className="container-fluid m-0 p-0">
        <div className="welcom-upper d-flex align-items-center">
          <h6 className="user_name mb-0 me-3">
            Hello 👋 {userStateDetail?.name || ""}
          </h6>
          <div className="dash_header_notify_wrap d-flex align-items-center">
            <div className="divider mx-2"></div>

            {/* Profile circle with user initial */}
            <Link
              to="/profile"
              className="dash_profile_image text-decoration-none"
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "#05051e",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "18px",
                }}
              >
                {userInitial}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Header;
