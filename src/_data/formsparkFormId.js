const formId = process.env.FORMSPARK_FORM_ID || null;

if (formId && /[^a-z0-9]/i.test(formId)) {
  throw new Error(
    "FORMSPARK_FORM_ID must be the alphanumeric Formspark form ID",
  );
}

export default formId;
