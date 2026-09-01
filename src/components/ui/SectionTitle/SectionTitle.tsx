import { Typography } from "@mui/material";

interface Props {
  children: React.ReactNode;
}

export default function SectionTitle({ children }: Props) {
  return (
    <Typography variant="h6" fontWeight={700} mb={3}>
      {children}
    </Typography>
  );
}
