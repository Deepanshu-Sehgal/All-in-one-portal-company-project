// src/pages/Categories.jsx
import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Pagination from "react-bootstrap/Pagination";
import { Button, Modal } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import moment from "moment";
import parse from "html-react-parser";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import { BASE_URL_USER, GET_ALL_CATEGORIES, GET_CATEGORY_BY_ID } from "../API";

import CreateCategory from "./CreateCategory";
import EditCategory from "./EditCategory";
import DeleteCategory from "./DeleteCategory";

function Categories() {
  const ITEMS_PER_PAGE = 5;
  const token = localStorage.getItem("token");

  const [categories, setCategories] = useState([]);
  const [filteredList, setFilteredList] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [createModal, setCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState(null);

  const formattedDate = (date) => moment(date).format("DD-MM-YYYY | HH:mm");

  // FETCH ALL
  useEffect(() => {
    fetchAllCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  useEffect(() => {
    filterList(searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, categories]);

  const fetchAllCategories = async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_CATEGORIES}`);
      if (res.status === 200 && Array.isArray(res.data?.data)) {
        const data = res.data.data;
        setCategories(data);

        const totalCount = data.length;
        setTotalPages(Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE)));

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        setFilteredList(data.slice(startIndex, startIndex + ITEMS_PER_PAGE));
      } else {
        // If API returns different shape, try to handle it gracefully
        const maybeData = res?.data?.data ?? res?.data;
        if (Array.isArray(maybeData)) {
          setCategories(maybeData);
          const totalCount = maybeData.length;
          setTotalPages(Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE)));
          const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
          setFilteredList(
            maybeData.slice(startIndex, startIndex + ITEMS_PER_PAGE)
          );
        } else {
          setCategories([]);
          setFilteredList([]);
          setTotalPages(1);
        }
      }
    } catch (error) {
      console.error("fetchAllCategories error:", error);
      toast.error("Failed to fetch categories");
    }
  };

  const fetchCategoryById = async (id) => {
    try {
      const res = await axios.get(
        `${BASE_URL_USER}${GET_CATEGORY_BY_ID}/${id}`,
        { headers: { Token: token } }
      );

      console.log(res);

      // normalize different possible response shapes
      let payload = undefined;
      if (res?.data) {
        if (res.data.data !== undefined) payload = res.data.data;
        else if (res.data.category !== undefined) payload = res.data.category;
        else payload = res.data;
      }

      // if data is array, pick first item
      if (Array.isArray(payload)) payload = payload[0];

      if (payload) {
        setSelectedCategory(payload);
      } else {
        // no usable payload — keep existing selectedCategory (table row) and warn
        console.warn("fetchCategoryById: no payload from API", res);
        toast.warn(
          "Category details not available from server; showing table data"
        );
      }
    } catch (error) {
      // Keep existing selectedCategory so UI isn't empty
      console.error("fetchCategoryById error:", error);
      if (error?.response?.status === 404) {
        toast.error("Category not found on server (404). Showing table data.");
      } else {
        toast.error("Failed to load category details. Showing table data.");
      }
    }
  };

  const filterList = (query) => {
    if (!query || !query.trim()) {
      const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
      setFilteredList(
        categories.slice(startIndex, startIndex + ITEMS_PER_PAGE)
      );
    } else {
      const filtered = categories.filter((cat) =>
        (cat.title || "").toLowerCase().includes(query.toLowerCase())
      );
      setFilteredList(filtered.slice(0, ITEMS_PER_PAGE));
      setTotalPages(Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE)));
    }
  };

  const onCreated = () => {
    setCreateModal(false);
    setCurrentPage(1);
    fetchAllCategories();
  };

  const onUpdated = () => {
    setEditModal(false);
    fetchAllCategories();
  };

  const onDeleted = () => {
    setDeleteModal(false);
    const remainingOnPage = filteredList.length - 1;
    if (remainingOnPage === 0 && currentPage > 1) {
      setCurrentPage((p) => p - 1);
    }
    fetchAllCategories();
  };

  return (
    <>
      <div className="container-fluid">
        <Header />
        <div className="row">
          <Sidebar />

          {/* ✨ SAME UI STRUCTURE AS GETLEADS */}
          <div className="col-9 main-dash-left">
            <section className="back-dashboard-sec comn-dashboard-page">
              <div className="main-notification-messege">
                {/* HEADER ROW LIKE GETLEADS */}
                <div className="notifi-list d-flex justify-content-between align-items-center">
                  <h6>Categories</h6>

                  <div className="d-flex align-items-center gap-3">
                    <Button
                      variant="dark"
                      className="fw-semibold px-4"
                      onClick={() => setCreateModal(true)}
                    >
                      + Create Category
                    </Button>

                    <input
                      type="text"
                      placeholder="Search"
                      className="form-control w-25"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </div>

                {/* TABLE WRAPPER LIKE GETLEADS */}
                <div className="notification-table pt-0">
                  <Table>
                    <thead>
                      <tr className="head-class-td">
                        <th>Title</th>
                        <th>Active</th>
                        <th>Pages</th>
                        <th>Created At</th>
                        <th>Updated At</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredList.length > 0 ? (
                        filteredList.map((cat) => (
                          <tr key={cat._id}>
                            <td>{cat.title}</td>
                            <td>{cat.active ? "Yes" : "No"}</td>
                            <td>{cat.pages?.length || 0}</td>
                            <td>{formattedDate(cat.createdAt)}</td>
                            <td>{formattedDate(cat.updatedAt)}</td>
                            <td>
                              <div className="d-flex gap-2">
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => {
                                    setSelectedCategory(cat);
                                    setEditModal(true);
                                  }}
                                >
                                  Edit
                                </Button>

                                <Button
                                  size="sm"
                                  variant="info"
                                  onClick={() => {
                                    // Show the table row data immediately, then try to refresh from API
                                    setSelectedCategory(cat);
                                    setViewModal(true);
                                    // attempt to fetch fresh details in background
                                    fetchCategoryById(cat._id);
                                  }}
                                >
                                  View
                                </Button>

                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => {
                                    setSelectedCategory(cat);
                                    setDeleteModal(true);
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center">
                            No categories found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {/* PAGINATION */}
                  {filteredList.length > 0 && (
                    <div className="cstm_pagination text-center">
                      <Pagination>
                        <Pagination.First
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                        />
                        <Pagination.Prev
                          onClick={() =>
                            setCurrentPage(Math.max(currentPage - 1, 1))
                          }
                          disabled={currentPage === 1}
                        />

                        {Array.from({ length: totalPages }).map((_, i) => (
                          <Pagination.Item
                            key={i + 1}
                            active={i + 1 === currentPage}
                            onClick={() => setCurrentPage(i + 1)}
                          >
                            {i + 1}
                          </Pagination.Item>
                        ))}

                        <Pagination.Next
                          onClick={() =>
                            setCurrentPage(
                              Math.min(currentPage + 1, totalPages)
                            )
                          }
                          disabled={currentPage === totalPages}
                        />

                        <Pagination.Last
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={currentPage === totalPages}
                        />
                      </Pagination>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* MODALS (UNCHANGED) */}
      <CreateCategory
        show={createModal}
        onHide={() => setCreateModal(false)}
        onCreated={onCreated}
      />

      <EditCategory
        show={editModal}
        onHide={() => setEditModal(false)}
        category={selectedCategory}
        onUpdated={onUpdated}
      />

      <DeleteCategory
        show={deleteModal}
        onHide={() => setDeleteModal(false)}
        category={selectedCategory}
        onDeleted={onDeleted}
      />

      {/* VIEW CATEGORY MODAL (Balanced Font Sizes) */}
      <Modal
        show={viewModal}
        onHide={() => setViewModal(false)}
        centered
        size="xl"
        scrollable
        className="comm_modal cst_inner_wid_modal"
      >
        <Modal.Header closeButton className="bg-dark text-white border-0">
          <Modal.Title className="fs-2 fw-bold">
            📂 Category Details
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4 bg-light">
          {selectedCategory ? (
            <div className="container-fluid">
              {/* HEADER SECTION */}
              <div className="mb-4 pb-3 border-bottom">
                <h3
                  className="fw-bold mb-1 text-dark"
                  style={{ fontSize: "20px" }}
                >
                  {selectedCategory.title}
                </h3>

                <span className="text-muted" style={{ fontSize: "15px" }}>
                  Slug: {selectedCategory.slug}
                </span>
                <br />
                <span className="text-muted" style={{ fontSize: "15px" }}>
                  Created At: {formattedDate(selectedCategory.createdAt)}
                </span>
                <br />
                <span className="text-muted" style={{ fontSize: "15px" }}>
                  Updated At: {formattedDate(selectedCategory.updatedAt)}
                </span>
              </div>

              {/* GRID DETAILS */}
              <div className="row g-4">
                {[
                  ["Title", selectedCategory.title],
                  ["Active", selectedCategory.active ? "Yes" : "No"],
                  ["Pages", selectedCategory.pages?.length || 0],
                  [
                    "Category Description",
                    selectedCategory.categoryDesc || "—",
                  ],
                  [
                    "Full Service Heading",
                    selectedCategory.fullServiceHeading || "—",
                  ],
                  [
                    "Full Service Sub Heading",
                    selectedCategory.fullServiceSubHeading || "—",
                  ],
                ].map(([label, value], i) => (
                  <div className="col-md-6" key={i}>
                    <div className="p-3 rounded-3 bg-white shadow-sm border">
                      {/* Heading */}
                      <h6
                        className="fw-bold text-secondary mb-1"
                        style={{ fontSize: "15px" }}
                      >
                        {label}
                      </h6>

                      {/* Value */}
                      <p
                        className="mb-0 text-dark"
                        style={{ fontSize: "15px", lineHeight: "1.4" }}
                      >
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* MAIN DESCRIPTION */}
              <div className="mt-4">
                <div className="p-4 rounded-3 bg-white shadow-sm border">
                  <h5
                    className="fw-bold text-secondary mb-2"
                    style={{ fontSize: "16px" }}
                  >
                    Main Description
                  </h5>

                  <div
                    className="text-dark"
                    style={{ fontSize: "15px", lineHeight: "1.5" }}
                  >
                    {selectedCategory.mainDescription ? (
                      <div>{parse(selectedCategory.mainDescription)}</div>
                    ) : (
                      <p className="mb-0">—</p>
                    )}
                  </div>
                </div>
              </div>

              {/* FAQ SECTION */}
              <div className="mt-4">
                <h5
                  className="fw-bold text-dark mb-3"
                  style={{ fontSize: "16px" }}
                >
                  FAQs
                </h5>

                {Array.isArray(selectedCategory.faqs) &&
                selectedCategory.faqs.length > 0 ? (
                  selectedCategory.faqs.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-3 bg-white mb-3 shadow-sm border"
                    >
                      <h6 className="fw-bold" style={{ fontSize: "16px" }}>
                        Q: {f.question || "—"}
                      </h6>

                      <p
                        className="mb-0"
                        style={{ fontSize: "15px", lineHeight: "1.4" }}
                      >
                        A: {f.answer || "—"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted" style={{ fontSize: "15px" }}>
                    No FAQs available
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-center fs-4 text-muted">No data found</p>
          )}
        </Modal.Body>

        <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
          <Button
            variant="outline-dark"
            size="lg"
            className="px-5 fw-semibold"
            onClick={() => setViewModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default Categories;
