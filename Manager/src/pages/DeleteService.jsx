// // src/pages/DeleteService.jsx
// import React, { useState } from "react";
// import { Modal, Button } from "react-bootstrap";

// export default function DeleteService({ show, onHide, service }) {
//   const [loading, setLoading] = useState(false);

//   const handleDelete = () => {
//     setLoading(true);

//     // No API yet — simulate
//     setTimeout(() => {
//       setLoading(false);
//       onHide();
//     }, 600);
//   };

//   return (
//     <Modal
//       show={show}
//       onHide={onHide}
//       centered
//       size="lg"
//       className="comm_modal cst_inner_wid_modal"
//     >
//       {/* HEADER — Same style as Create/Edit modal */}
//       <Modal.Header
//         closeButton
//         className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
//       >
//         <Modal.Title className="fs-2 fw-bold">🗑️ Delete Service</Modal.Title>
//       </Modal.Header>

//       {/* BODY — Gray background + White card */}
//       <Modal.Body className="p-4 bg-light">
//         <div className="p-4 rounded-3 bg-white shadow-sm border">
//           <h5 className="fw-bold text-dark mb-3">
//             Are you sure you want to delete this service?
//           </h5>

//           <p className="fs-5 mb-0">
//             Service: <strong>{service?.hero?.title}</strong>
//           </p>
//         </div>
//       </Modal.Body>

//       {/* FOOTER — Styled same as Create/Edit modals */}
//       <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
//         <Button
//           variant="outline-dark"
//           size="lg"
//           className="px-5 fw-semibold"
//           onClick={onHide}
//           disabled={loading}
//         >
//           Cancel
//         </Button>

//         <Button
//           variant="danger"
//           size="lg"
//           className="px-5 fw-semibold"
//           onClick={handleDelete}
//           disabled={loading}
//         >
//           {loading ? "Deleting..." : "Yes, Delete"}
//         </Button>
//       </Modal.Footer>
//     </Modal>
//   );
// }

// src/pages/DeleteService.jsx
import React, { useState } from "react";
import { Modal, Button } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { BASE_URL_USER, DELETE_SERVICE } from "../API";

export default function DeleteService({ show, onHide, service, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const handleDelete = async () => {
    if (!service?._id) return toast.error("Invalid service ID");

    setLoading(true);

    try {
      await axios.delete(`${BASE_URL_USER}${DELETE_SERVICE}/${service._id}`, {
        headers: { Token: token },
      });

      toast.success("Service deleted successfully");

      onHide();
      onDeleted?.(); // allow parent to refresh the list
    } catch (err) {
      console.error(err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          "Failed to delete service"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="lg"
      className="comm_modal cst_inner_wid_modal"
    >
      {/* HEADER — Same style as Create/Edit modal */}
      <Modal.Header
        closeButton
        className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
      >
        <Modal.Title className="fs-2 fw-bold">🗑️ Delete Service</Modal.Title>
      </Modal.Header>

      {/* BODY — Gray background + White card */}
      <Modal.Body className="p-4 bg-light">
        <div className="p-4 rounded-3 bg-white shadow-sm border">
          <h5 className="fw-bold text-dark mb-3">
            Are you sure you want to delete this service?
          </h5>

          <p className="fs-5 mb-0">
            Service: <strong>{service?.hero?.title}</strong>
          </p>
        </div>
      </Modal.Body>

      {/* FOOTER — Styled same as Create/Edit modals */}
      <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
        <Button
          variant="outline-dark"
          size="lg"
          className="px-5 fw-semibold"
          onClick={onHide}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="danger"
          size="lg"
          className="px-5 fw-semibold"
          onClick={handleDelete}
          disabled={loading}
        >
          {loading ? "Deleting..." : "Yes, Delete"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
