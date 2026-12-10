/** Candidaturas de ejemplo que la base crea al arrancar. Sirven para enseñar el panel y la consulta de estado. */
export const demoSamples = [
  {
    email: "hector.luna@example.com",
    code: "VLJ-7K3PQA",
    label: "Seleccionada, lista para pagar la cuota",
  },
  {
    email: "nuria.beltran@example.com",
    code: "VLJ-2M8CDE",
    label: "Cuota de expositor ya pagada",
  },
  {
    email: "marcos.vidal@example.com",
    code: "VLJ-9Q4LWN",
    label: "Pendiente de revisión",
  },
] as const;
