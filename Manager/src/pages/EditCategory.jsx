// src/pages/EditCategory.jsx
import React, { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import { BASE_URL_USER } from "../API";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function EditCategory({ show, onHide, category, onUpdated }) {
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [active, setActive] = useState(true);
  const [categoryDesc, setCategoryDesc] = useState("");
  const [fullServiceHeading, setFullServiceHeading] = useState("");
  const [fullServiceSubHeading, setFullServiceSubHeading] = useState("");
  const [mainDescription, setMainDescription] = useState("");
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);
  const [loading, setLoading] = useState(false);

  // slugify helper
  const slugify = (text) =>
    text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "")
      .replace(/\-+/g, "-");

  useEffect(() => {
    if (category) {
      setTitle(category.title || "");
      setSlug(category.slug || "");
      setActive(Boolean(category.active));
      setCategoryDesc(category.categoryDesc || "");
      setFullServiceHeading(category.fullServiceHeading || "");
      setFullServiceSubHeading(category.fullServiceSubHeading || "");
      setMainDescription(category.mainDescription || "");
      setFaqs(
        Array.isArray(category.faqs) && category.faqs.length
          ? category.faqs
          : [{ question: "", answer: "" }]
      );
    }
  }, [category]);

  // regenerate slug when title changes
  useEffect(() => {
    setSlug(title ? slugify(title) : "");
  }, [title]);

  const handleUpdate = async () => {
    if (!category) return;

    if (!title.trim()) {
      toast.error("Category title is required");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: title.trim(),
        slug,
        active,
        categoryDesc,
        fullServiceHeading,
        fullServiceSubHeading,
        mainDescription,
        faqs: faqs.filter((f) => f.question.trim() || f.answer.trim()),
      };

      await axios.put(`${BASE_URL_USER}/category/${category._id}`, payload, {
        headers: { Token: token },
      });

      toast.success("Category updated successfully");
      onUpdated?.();
      onHide();
    } catch (err) {
      console.error("Update category error:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          "Failed to update category"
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
      {/* HEADER */}
      <Modal.Header
        closeButton
        className="bg-dark text-white border-0 d-flex align-items-center justify-content-between"
      >
        <Modal.Title className="fs-2 fw-bold">✏️ Edit Category</Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4 bg-light">
        <div className="p-4 rounded-3 bg-white shadow-sm border">
          {/* CATEGORY TITLE */}
          <Form.Group className="mb-4">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Category Title
            </h6>
            <Form.Control
              type="text"
              placeholder="Enter category title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                fontSize: "14px",
                height: "38px",
              }}
            />
          </Form.Group>

          {/* SLUG */}
          <Form.Group className="mb-4">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Slug
            </h6>
            <Form.Control
              type="text"
              value={slug}
              readOnly
              disabled
              style={{
                fontSize: "14px",
                height: "38px",
                background: "#f8f9fa",
              }}
            />
          </Form.Group>

          {/* STATUS */}
          <Form.Group className="mb-4">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Status
            </h6>
            <Form.Select
              value={active}
              onChange={(e) => setActive(e.target.value === "true")}
              style={{ fontSize: "14px", height: "38px" }}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Form.Select>
          </Form.Group>

          {/* CATEGORY DESC */}
          <Form.Group className="mb-4">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Category Description
            </h6>
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="Short description"
              value={categoryDesc}
              onChange={(e) => setCategoryDesc(e.target.value)}
              style={{ fontSize: "14px" }}
            />
          </Form.Group>

          {/* FULL SERVICE HEADING */}
          <Form.Group className="mb-3">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Full Service Heading
            </h6>
            <Form.Control
              type="text"
              placeholder="Full service heading"
              value={fullServiceHeading}
              onChange={(e) => setFullServiceHeading(e.target.value)}
              style={{ height: "38px", fontSize: "14px" }}
            />
          </Form.Group>

          {/* FULL SERVICE SUB HEADING */}
          <Form.Group className="mb-3">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Full Service Sub Heading
            </h6>
            <Form.Control
              type="text"
              placeholder="Full service sub heading"
              value={fullServiceSubHeading}
              onChange={(e) => setFullServiceSubHeading(e.target.value)}
              style={{ height: "38px", fontSize: "14px" }}
            />
          </Form.Group>

          {/* MAIN DESCRIPTION */}
          <Form.Group className="mb-4">
            <h6
              className="fw-bold text-secondary mb-2"
              style={{ fontSize: "16px" }}
            >
              Main Description
            </h6>
            <ReactQuill
              theme="snow"
              value={mainDescription}
              onChange={setMainDescription}
            />
          </Form.Group>

          {/* FAQs */}
          <div className="mb-3">
            <h6
              className="fw-bold text-secondary mb-3"
              style={{ fontSize: "16px" }}
            >
              FAQs
            </h6>

            {faqs.map((f, idx) => (
              <div
                key={idx}
                className="mb-3 p-3 border rounded bg-light-subtle"
              >
                <Form.Control
                  placeholder="Question"
                  className="mb-2"
                  value={f.question}
                  onChange={(e) => {
                    const updated = [...faqs];
                    updated[idx].question = e.target.value;
                    setFaqs(updated);
                  }}
                  style={{ height: "38px", fontSize: "14px" }}
                />

                <Form.Control
                  placeholder="Answer"
                  as="textarea"
                  rows={2}
                  value={f.answer}
                  onChange={(e) => {
                    const updated = [...faqs];
                    updated[idx].answer = e.target.value;
                    setFaqs(updated);
                  }}
                  style={{ fontSize: "14px" }}
                />

                <Button
                  variant="danger"
                  className="mt-2"
                  style={{ padding: "5px 10px", fontSize: "14px" }}
                  onClick={() => {
                    setFaqs((prev) => prev.filter((_, i) => i !== idx));
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}

            <Button
              variant="dark"
              style={{
                padding: "6px 12px",
                fontSize: "14px",
                fontWeight: "600",
              }}
              onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
            >
              + Add FAQ
            </Button>
          </div>
        </div>
      </Modal.Body>

      {/* FOOTER BUTTONS */}
      <Modal.Footer className="border-0 bg-white p-3 d-flex justify-content-end">
        <Button
          variant="outline-dark"
          size="sm"
          className="px-5 fw-semibold"
          onClick={onHide}
          disabled={loading}
          style={{ height: "30px", fontSize: "14px" }}
        >
          Cancel
        </Button>

        <Button
          variant="dark"
          size="sm"
          className="px-5 fw-semibold"
          onClick={handleUpdate}
          disabled={loading}
          style={{ height: "30px", fontSize: "14px" }}
        >
          {loading ? "Updating..." : "Update"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
