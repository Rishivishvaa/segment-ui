import React from "react";
import {
  Box,
  Drawer,
  IconButton,
  Typography,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function CommonDrawer({ openDrawer, setOpenDrawer, title = "Saving Segment", content }) {
  return (
    <Drawer
      anchor="right"
      open={openDrawer}
      onClose={() => setOpenDrawer(false)}
      PaperProps={{
        sx: {
          width: 400, 
          p: 2,
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Typography variant="h6">{title}</Typography>
        <IconButton size="small" onClick={() => setOpenDrawer(false)}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ overflowY: "auto", flex: 1 }}>
        {content && content()}
      </Box>
    </Drawer>
  );
}
