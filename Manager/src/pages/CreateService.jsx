// src/pages/CreateService.jsx
import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Accordion } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BASE_URL_USER,
  CREATE_SUBSERVICE,
  CREATE_SERVICE,
  GET_ALL_CATEGORIES,
  GET_ALL_SERVICES,
} from "../API";

export default function CreateService({ show, onHide, onCreated }) {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(false);

  // ================= CATEGORY =================
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");

  // ================= SERVICE =================
  const [services, setServices] = useState([]);
  const [service, setService] = useState("");
  const [customServiceName, setCustomServiceName] = useState("");
  const [customServiceSlug, setCustomServiceSlug] = useState("");

  // ================= BASIC =================
  const [slug, setSlug] = useState("");

  // ================= HERO =================
  const [hero, setHero] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    phone: "",
  });

  // ================= WHY THIS MATTERS =================
  const [whyThisMattersTitle, setWhyThisMattersTitle] = useState("");
  const [whyThisMattersCards, setWhyThisMattersCards] = useState([
    { heading: "", text: "" },
  ]);

  // ================= WHO WE HELP =================
  const [whoWeHelpTitle, setWhoWeHelpTitle] = useState("");
  const [whoWeHelpCards, setWhoWeHelpCards] = useState([
    { icon: "", title: "", description: "" },
  ]);

  // ================= COMPARISON =================
  const [comparisonTitle, setComparisonTitle] = useState("");
  const [comparisonTable, setComparisonTable] = useState([
    { visa: "", changesTo: "", notes: "" },
  ]);

  // ================= WHY CHOOSE =================
  const [whyChooseTitle, setWhyChooseTitle] = useState("");
  const [whyChooseFeatures, setWhyChooseFeatures] = useState([
    { icon: "", heading: "", text: "" },
  ]);

  // ================= FAQ =================
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);

  // ================= CTA =================
  const [ctaSection, setCtaSection] = useState({
    title: "",
    subtitle: "",
    buttonText: "",
    phone: "",
  });

  // ================= DISCLAIMER =================
  const [disclaimer, setDisclaimer] = useState("");

  // ================= ACTIVE =================
  const [active, setActive] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchServices();
  }, []);

  const formatSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-") // space -> -
      .replace(/[^a-z0-9-]/g, "") // special chars remove
      .replace(/-+/g, "-"); // multiple - fix
  };
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_CATEGORIES}`);
      if (Array.isArray(res.data?.data)) setCategories(res.data.data);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_SERVICES}`);
      if (Array.isArray(res.data?.data)) setServices(res.data.data);
    } catch {
      toast.error("Failed to load services");
    }
  };

  const handleCreate = async () => {
    if (!service) return toast.error("Please select service");
    if (!slug.trim()) return toast.error("Slug required");
    if (!hero.title.trim()) return toast.error("Hero title required");

    setLoading(true);

    try {
      let serviceId = service;

      if (service === "custom") {
        if (!category) return toast.error("Select category for new service");
        if (!customServiceName.trim())
          return toast.error("Service name required");

        const newService = await axios.post(
          `${BASE_URL_USER}${CREATE_SERVICE}`,
          {
            category,
            name: customServiceName,
            slug:
              customServiceSlug ||
              customServiceName.toLowerCase().replace(/\s+/g, "-"),
            active: true,
          },
          { headers: { Token: token } },
        );

        serviceId = newService.data.data._id;
      }

      const body = {
        service: serviceId,
        slug: slug.trim(),
        hero,
        whyThisMatters: {
          title: whyThisMattersTitle,
          cards: whyThisMattersCards,
        },
        whoWeHelp: {
          title: whoWeHelpTitle,
          cards: whoWeHelpCards,
        },
        comparisonSection: {
          title: comparisonTitle,
          table: comparisonTable,
        },
        whyChoose: {
          title: whyChooseTitle,
          features: whyChooseFeatures,
        },
        faqs,
        ctaSection,
        disclaimer,
        active,
      };

      await axios.post(`${BASE_URL_USER}${CREATE_SUBSERVICE}`, body, {
        headers: { Token: token },
      });

      toast.success("SubService created successfully");
      onHide();
      onCreated?.();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to create subservice",
      );
    } finally {
      setLoading(false);
    }
  };

  const updateArray = (setter, array, index, key, value) => {
    const updated = [...array];
    updated[index][key] = value;
    setter(updated);
  };

  return (
    <Modal show={show} onHide={onHide} centered size="xl">
      <Modal.Header closeButton className="bg-dark text-white">
        <Modal.Title>➕ Create Sub Service</Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4 bg-light">
        <div className="p-4 bg-white border rounded shadow-sm">
          {/* CATEGORY */}
          <Form.Group className="mb-4">
            <Form.Label>Select Category</Form.Label>
            <Form.Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.title}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {/* SERVICE */}
          <Form.Group className="mb-4">
            <Form.Label>Select Service</Form.Label>
            <Form.Select
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              <option value="">Select service</option>
              {services.map((srv) => (
                <option key={srv._id} value={srv._id}>
                  {srv.name}
                </option>
              ))}
              <option value="custom">Other / Create New</option>
            </Form.Select>
          </Form.Group>

          {service === "custom" && (
            <>
              <Form.Control
                className="mb-3"
                placeholder="Service Name"
                value={customServiceName}
                onChange={(e) => setCustomServiceName(e.target.value)}
              />
              <Form.Control
                className="mb-3"
                placeholder="Service Slug"
                value={customServiceSlug}
                onChange={(e) => setCustomServiceSlug(formatSlug(e.target.value))}
              />
            </>
          )}

          <Form.Control
            className="mb-4"
            placeholder="SubService Slug"
            value={slug}
            onChange={(e) => setSlug(formatSlug(e.target.value))}
          />

          <Accordion alwaysOpen>
            {/* HERO */}
            <Accordion.Item eventKey="0">
              <Accordion.Header>Hero Section</Accordion.Header>
              <Accordion.Body>
                {Object.keys(hero).map((key) => (
                  <Form.Control
                    key={key}
                    className="mb-2"
                    placeholder={key}
                    value={hero[key]}
                    onChange={(e) =>
                      setHero({ ...hero, [key]: e.target.value })
                    }
                  />
                ))}
              </Accordion.Body>
            </Accordion.Item>

            {/* WHY THIS MATTERS */}
            <Accordion.Item eventKey="1">
              <Accordion.Header>Why This Matters</Accordion.Header>
              <Accordion.Body>
                <Form.Control
                  className="mb-3"
                  placeholder="Section Title"
                  value={whyThisMattersTitle}
                  onChange={(e) => setWhyThisMattersTitle(e.target.value)}
                />

                {whyThisMattersCards.map((card, i) => (
                  <div key={i} className="border p-3 mb-3">
                    <Form.Control
                      className="mb-2"
                      placeholder="Heading"
                      value={card.heading}
                      onChange={(e) =>
                        updateArray(
                          setWhyThisMattersCards,
                          whyThisMattersCards,
                          i,
                          "heading",
                          e.target.value,
                        )
                      }
                    />
                    <Form.Control
                      as="textarea"
                      placeholder="Text"
                      value={card.text}
                      onChange={(e) =>
                        updateArray(
                          setWhyThisMattersCards,
                          whyThisMattersCards,
                          i,
                          "text",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                ))}
                <Button
                  size="sm"
                  onClick={() =>
                    setWhyThisMattersCards([
                      ...whyThisMattersCards,
                      { heading: "", text: "" },
                    ])
                  }
                >
                  + Add Card
                </Button>
              </Accordion.Body>
            </Accordion.Item>

            <Accordion.Item eventKey="2">
              <Accordion.Header>Who We Help</Accordion.Header>
              <Accordion.Body>
                <Form.Control
                  className="mb-3"
                  placeholder="Section Title"
                  value={whoWeHelpTitle}
                  onChange={(e) => setWhoWeHelpTitle(e.target.value)}
                />

                {whoWeHelpCards.map((card, i) => (
                  <div key={i} className="border p-3 mb-3">
                    <Form.Control
                      className="mb-2"
                      placeholder="Icon"
                      value={card.icon}
                      onChange={(e) =>
                        updateArray(
                          setWhoWeHelpCards,
                          whoWeHelpCards,
                          i,
                          "icon",
                          e.target.value,
                        )
                      }
                    />
                    <Form.Control
                      className="mb-2"
                      placeholder="Title"
                      value={card.title}
                      onChange={(e) =>
                        updateArray(
                          setWhoWeHelpCards,
                          whoWeHelpCards,
                          i,
                          "title",
                          e.target.value,
                        )
                      }
                    />
                    <Form.Control
                      as="textarea"
                      placeholder="Description"
                      value={card.description}
                      onChange={(e) =>
                        updateArray(
                          setWhoWeHelpCards,
                          whoWeHelpCards,
                          i,
                          "description",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                ))}
                <Button
                  size="sm"
                  onClick={() =>
                    setWhoWeHelpCards([
                      ...whoWeHelpCards,
                      { icon: "", title: "", description: "" },
                    ])
                  }
                >
                  + Add Card
                </Button>
              </Accordion.Body>
            </Accordion.Item>

            {/* COMPARISON SECTION */}
            <Accordion.Item eventKey="3">
              <Accordion.Header>Comparison Section</Accordion.Header>
              <Accordion.Body>
                <Form.Control
                  className="mb-3"
                  placeholder="Section Title"
                  value={comparisonTitle}
                  onChange={(e) => setComparisonTitle(e.target.value)}
                />

                {comparisonTable.map((row, i) => (
                  <div key={i} className="border p-3 mb-3">
                    <Form.Control
                      className="mb-2"
                      placeholder="Visa"
                      value={row.visa}
                      onChange={(e) =>
                        updateArray(
                          setComparisonTable,
                          comparisonTable,
                          i,
                          "visa",
                          e.target.value,
                        )
                      }
                    />

                    <Form.Control
                      className="mb-2"
                      placeholder="Changes To"
                      value={row.changesTo}
                      onChange={(e) =>
                        updateArray(
                          setComparisonTable,
                          comparisonTable,
                          i,
                          "changesTo",
                          e.target.value,
                        )
                      }
                    />

                    <Form.Control
                      as="textarea"
                      placeholder="Notes"
                      value={row.notes}
                      onChange={(e) =>
                        updateArray(
                          setComparisonTable,
                          comparisonTable,
                          i,
                          "notes",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                ))}

                <Button
                  size="sm"
                  onClick={() =>
                    setComparisonTable([
                      ...comparisonTable,
                      { visa: "", changesTo: "", notes: "" },
                    ])
                  }
                >
                  + Add Row
                </Button>
              </Accordion.Body>
            </Accordion.Item>

            {/* WHY CHOOSE */}
            <Accordion.Item eventKey="4">
              <Accordion.Header>Why Choose</Accordion.Header>
              <Accordion.Body>
                <Form.Control
                  className="mb-3"
                  placeholder="Section Title"
                  value={whyChooseTitle}
                  onChange={(e) => setWhyChooseTitle(e.target.value)}
                />

                {whyChooseFeatures.map((feature, i) => (
                  <div key={i} className="border p-3 mb-3">
                    <Form.Control
                      className="mb-2"
                      placeholder="Icon"
                      value={feature.icon}
                      onChange={(e) =>
                        updateArray(
                          setWhyChooseFeatures,
                          whyChooseFeatures,
                          i,
                          "icon",
                          e.target.value,
                        )
                      }
                    />

                    <Form.Control
                      className="mb-2"
                      placeholder="Heading"
                      value={feature.heading}
                      onChange={(e) =>
                        updateArray(
                          setWhyChooseFeatures,
                          whyChooseFeatures,
                          i,
                          "heading",
                          e.target.value,
                        )
                      }
                    />

                    <Form.Control
                      as="textarea"
                      placeholder="Text"
                      value={feature.text}
                      onChange={(e) =>
                        updateArray(
                          setWhyChooseFeatures,
                          whyChooseFeatures,
                          i,
                          "text",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                ))}

                <Button
                  size="sm"
                  onClick={() =>
                    setWhyChooseFeatures([
                      ...whyChooseFeatures,
                      { icon: "", heading: "", text: "" },
                    ])
                  }
                >
                  + Add Feature
                </Button>
              </Accordion.Body>
            </Accordion.Item>

            {/* FAQs */}
            <Accordion.Item eventKey="5">
              <Accordion.Header>FAQs</Accordion.Header>
              <Accordion.Body>
                {faqs.map((faq, i) => (
                  <div key={i} className="border p-3 mb-3">
                    <Form.Control
                      className="mb-2"
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) =>
                        updateArray(
                          setFaqs,
                          faqs,
                          i,
                          "question",
                          e.target.value,
                        )
                      }
                    />

                    <Form.Control
                      as="textarea"
                      placeholder="Answer"
                      value={faq.answer}
                      onChange={(e) =>
                        updateArray(setFaqs, faqs, i, "answer", e.target.value)
                      }
                    />
                  </div>
                ))}

                <Button
                  size="sm"
                  onClick={() =>
                    setFaqs([...faqs, { question: "", answer: "" }])
                  }
                >
                  + Add FAQ
                </Button>
              </Accordion.Body>
            </Accordion.Item>

            {/* CTA SECTION */}
            <Accordion.Item eventKey="6">
              <Accordion.Header>CTA Section</Accordion.Header>
              <Accordion.Body>
                <Form.Control
                  className="mb-2"
                  placeholder="Title"
                  value={ctaSection.title}
                  onChange={(e) =>
                    setCtaSection({ ...ctaSection, title: e.target.value })
                  }
                />

                <Form.Control
                  className="mb-2"
                  placeholder="Subtitle"
                  value={ctaSection.subtitle}
                  onChange={(e) =>
                    setCtaSection({ ...ctaSection, subtitle: e.target.value })
                  }
                />

                <Form.Control
                  className="mb-2"
                  placeholder="Button Text"
                  value={ctaSection.buttonText}
                  onChange={(e) =>
                    setCtaSection({ ...ctaSection, buttonText: e.target.value })
                  }
                />

                <Form.Control
                  placeholder="Phone"
                  value={ctaSection.phone}
                  onChange={(e) =>
                    setCtaSection({ ...ctaSection, phone: e.target.value })
                  }
                />
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          <Form.Group className="mt-4">
            <Form.Label>Disclaimer</Form.Label>
            <Form.Control
              as="textarea"
              value={disclaimer}
              onChange={(e) => setDisclaimer(e.target.value)}
            />
          </Form.Group>

          <Form.Select
            className="mt-3"
            value={active}
            onChange={(e) => setActive(e.target.value === "true")}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Form.Select>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button variant="dark" onClick={handleCreate} disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
