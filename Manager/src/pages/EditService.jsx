// src/pages/EditService.jsx
import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Accordion } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BASE_URL_USER,
  UPDATE_SERVICE,
  GET_ALL_CATEGORIES,
  GET_ALL_SERVICES,
  CREATE_SERVICE,
} from "../API";

export default function EditService({
  show,
  onHide,
  service,
  onUpdated,
  setRefresh,
}) {
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState("");
  const [customServiceName, setCustomServiceName] = useState("");
  const [customServiceSlug, setCustomServiceSlug] = useState("");

  const [slug, setSlug] = useState("");

  const [hero, setHero] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    phone: "",
  });

  const [whyThisMattersTitle, setWhyThisMattersTitle] = useState("");
  const [whyThisMattersCards, setWhyThisMattersCards] = useState([
    { heading: "", text: "" },
  ]);

  const [whoWeHelpTitle, setWhoWeHelpTitle] = useState("");
  const [whoWeHelpCards, setWhoWeHelpCards] = useState([
    { icon: "", title: "", description: "" },
  ]);

  const [comparisonTitle, setComparisonTitle] = useState("");
  const [comparisonTable, setComparisonTable] = useState([
    { visa: "", changesTo: "", notes: "" },
  ]);

  const [whyChooseTitle, setWhyChooseTitle] = useState("");
  const [whyChooseFeatures, setWhyChooseFeatures] = useState([
    { icon: "", heading: "", text: "" },
  ]);

  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);

  const [ctaSection, setCtaSection] = useState({
    title: "",
    subtitle: "",
    buttonText: "",
    phone: "",
  });

  const [disclaimer, setDisclaimer] = useState("");
  const [active, setActive] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchServices();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_CATEGORIES}`);
      setCategories(res.data?.data || []);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${BASE_URL_USER}${GET_ALL_SERVICES}`);
      setServices(res.data?.data || []);
    } catch {
      toast.error("Failed to load services");
    }
  };

  useEffect(() => {
    if (!service) return;

    setCategory(service.category?._id || "");
    setSelectedService(service.service?._id || "");
    setSlug(service.slug || "");
    setHero(service.hero || hero);

    setWhyThisMattersTitle(service?.whyThisMatters?.title || "");
    setWhyThisMattersCards(
      service?.whyThisMatters?.cards?.length
        ? service.whyThisMatters.cards
        : [{ heading: "", text: "" }],
    );

    setWhoWeHelpTitle(service?.whoWeHelp?.title || "");
    setWhoWeHelpCards(
      service?.whoWeHelp?.cards?.length
        ? service.whoWeHelp.cards
        : [{ icon: "", title: "", description: "" }],
    );

    setComparisonTitle(service?.comparisonSection?.title || "");
    setComparisonTable(
      service?.comparisonSection?.table?.length
        ? service.comparisonSection.table
        : [{ visa: "", changesTo: "", notes: "" }],
    );

    setWhyChooseTitle(service?.whyChoose?.title || "");
    setWhyChooseFeatures(
      service?.whyChoose?.features?.length
        ? service.whyChoose.features
        : [{ icon: "", heading: "", text: "" }],
    );

    setFaqs(
      service?.faqs?.length ? service.faqs : [{ question: "", answer: "" }],
    );

    setCtaSection(
      service?.ctaSection || {
        title: "",
        subtitle: "",
        buttonText: "",
        phone: "",
      },
    );

    setDisclaimer(service?.disclaimer || "");
    setActive(service.active ?? true);
  }, [service]);

  const updateArray = (setter, array, index, key, value) => {
    const updated = [...array];
    updated[index][key] = value;
    setter(updated);
  };

  const formatSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-") // spaces -> -
      .replace(/[^a-z0-9-]/g, "") // special chars remove
      .replace(/-+/g, "-"); // multiple - ko single -
  };

  const handleUpdate = async () => {
    if (!selectedService) return toast.error("Select service");
    if (!slug.trim()) return toast.error("Slug required");
    if (!hero.title.trim()) return toast.error("Hero title required");

    setLoading(true);

    try {
      let serviceId = selectedService;

      if (selectedService === "custom") {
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
        category,
        service: serviceId,
        slug,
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

      await axios.put(
        `${BASE_URL_USER}${UPDATE_SERVICE}/${service._id}`,
        body,
        { headers: { Token: token } },
      );

      toast.success("Service updated successfully");
      setRefresh?.((r) => !r);
      onUpdated?.();
      onHide();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Edit Service</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form.Select
          className="mb-3"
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

        <Form.Select
          className="mb-3"
          value={selectedService}
          onChange={(e) => setSelectedService(e.target.value)}
        >
          <option value="">Select service</option>
          {services.map((srv) => (
            <option key={srv._id} value={srv._id}>
              {srv.name}
            </option>
          ))}
          {/* <option value="custom">Other / Create New</option> */}
        </Form.Select>

        <Form.Control
          className="mb-3"
          placeholder="Slug"
          value={slug}
          onChange={(e) => setSlug(formatSlug(e.target.value))}
        />

        {/* Full Accordion Sections (Hero, Why This Matters, Who We Help, Comparison, Why Choose, FAQ, CTA) */}
        {/* Already implemented above logic; UI structure same as you provided */}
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
                  onChange={(e) => setHero({ ...hero, [key]: e.target.value })}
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

          {/* WHO WE HELP */}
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
                      updateArray(setFaqs, faqs, i, "question", e.target.value)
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
                onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
              >
                + Add FAQ
              </Button>
            </Accordion.Body>
          </Accordion.Item>

          {/* CTA SECTION */}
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

          {/* Similar pattern continues for Comparison, Why Choose, FAQ, CTA */}
        </Accordion>
        <Button
          variant="dark"
          className="mt-4"
          onClick={handleUpdate}
          disabled={loading}
        >
          {loading ? "Updating..." : "Update"}
        </Button>
      </Modal.Body>
    </Modal>
  );
}
