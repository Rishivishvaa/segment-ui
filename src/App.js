import React, { useMemo, useState } from "react";
import {
  Box, Button,
  FormControl, Grid, IconButton, InputLabel,
  MenuItem, Paper, Select, Stack, TextField, Typography
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import ReplayIcon from "@mui/icons-material/Replay";
import { SCHEMA_OPTIONS, WEBHOOK_URL } from "./constant/constant";
import CommonDrawer from "./components/commonDrawer";


const Dot = ({ color }) => (
  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: color }} />
);

export default function App() {
  const [open, setOpen] = useState(false);
  const [segmentName, setSegmentName] = useState("");
  const [rows, setRows] = useState([]);
  const [picker, setPicker] = useState("");
  const [sending, setSending] = useState(false);

  const remaining = useMemo(
    () => SCHEMA_OPTIONS.filter(o => !rows.some(r => r.value === o.value)),
    [rows]
  );

  const handleAdd = () => {
    if (!picker) return;
    const opt = SCHEMA_OPTIONS.find(o => o.value === picker);
    if (!opt) return;
    setRows(prev => [...prev, opt]);
    setPicker("");
  };

  const handleChangeRow = (idx, value) => {
    const opt = SCHEMA_OPTIONS.find(o => o.value === value);
    if (!opt) return;
    setRows(prev => {
      if (prev.some((r, i) => i !== idx && r.value === value)) return prev;
      const next = [...prev];
      next[idx] = opt;
      return next;
    });
  };

  const handleRemove = (idx) => setRows(prev => prev.filter((_, i) => i !== idx));

  const save = async () => {
    if (!segmentName.trim() || rows.length === 0) {
      alert("Enter segment name and add at least one schema.");
      return;
    }
    const payload = {
      segment_name: segmentName.trim(),
      schema: rows.map(r => ({ [r.value]: r.label })),
    };
    try {
      setSending(true);
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      alert("Segment saved! Check webhook.site for the payload.");
      setOpen(false);
      setSegmentName("");
      setRows([]);
      setPicker("");
    } catch (e) {
      alert(`Failed to save: ${e?.message || e}`);
    } finally {
      setSending(false);
    }
  };

  const drawerContent = () => {
    return (
      <Stack
        spacing={2}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Scrollable main content */}
        <Box sx={{ flex: 1, overflowY: "auto", pr: 1 }}>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Enter the Name of the Segment
            </Typography>
            <TextField
              fullWidth
              placeholder="Name of the segment"
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
              size="small"
            />
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            To save your segment, you need to add the schemas to build the query
          </Typography>

          {/* Blue box */}
          <Paper
            variant="outlined"
            sx={{
              borderColor: "#bcd0ff",
              bgcolor: "#e9f0ff",
              p: 1.5,
              borderRadius: 1.25,
              mt: 1.5,
            }}
          >
            <Stack spacing={1}>
              {rows.map((r, idx) => {
                const optionsForThis = [
                  r,
                  ...SCHEMA_OPTIONS.filter(
                    o =>
                      o.value !== r.value &&
                      !rows.some((rr, i) => i !== idx && rr.value === o.value)
                  ),
                ];
                return (
                  <Grid
                    key={r.value + idx}
                    container
                    alignItems="center"
                    columnGap={1}
                    rowGap={1}
                  >
                    <Grid item>
                      <Dot color="#2ecc71" />
                    </Grid>
                    <Grid item xs>
                      <FormControl fullWidth size="small">
                        <Select
                          value={r.value}
                          onChange={e =>
                            handleChangeRow(idx, e.target.value)
                          }
                        >
                          {optionsForThis.map(o => (
                            <MenuItem key={o.value} value={o.value}>
                              {o.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item>
                      <IconButton
                        aria-label="Remove"
                        size="small"
                        onClick={() => handleRemove(idx)}
                        sx={{ border: "1px solid", borderColor: "divider" }}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                );
              })}

              {/* Add row */}
              <Grid container alignItems="center" columnGap={1} rowGap={1}>
                <Grid item>
                  <Dot color="#e74c3c" />
                </Grid>
                <Grid item xs>
                  <FormControl fullWidth size="small">
                    <InputLabel
                      shrink={false}
                      sx={{ display: picker ? "none" : "block" }}
                    />
                    <Select
                      displayEmpty
                      value={picker}
                      onChange={e => setPicker(e.target.value)}
                      renderValue={v =>
                        v
                          ? (SCHEMA_OPTIONS.find(o => o.value === v) || {})
                            .label
                          : "Add schema to segment"
                      }
                    >
                      {remaining.map(o => (
                        <MenuItem key={o.value} value={o.value}>
                          {o.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <IconButton
                    title="Reset"
                    size="small"
                    onClick={() => setPicker("")}
                    sx={{ border: "1px solid", borderColor: "divider" }}
                  >
                    <ReplayIcon fontSize="small" />
                  </IconButton>
                </Grid>
              </Grid>

              <Button
                onClick={handleAdd}
                disabled={!picker}
                variant="text"
                sx={{
                  alignSelf: "flex-start",
                  mt: 0.5,
                  textTransform: "none",
                  color: picker ? "#12B76A" : "text.disabled",
                }}
              >
                + Add new schema
              </Button>
            </Stack>
          </Paper>
        </Box>

        {/* Fixed Footer */}
        <Box
          sx={{
            pt: 2,
            pb: 4,
            borderTop: "1px solid",
            borderColor: "divider",
            position: "sticky",
            bottom: 0,
            backgroundColor: "background.paper",
          }}
        >
          <Stack direction="row" justifyContent="flex-start" spacing={1.5}>
            <Button
              variant="contained"
              color="success"
              onClick={save}
              disabled={sending}
            >
              Save the Segment
            </Button>

            <Button variant="contained" sx={{ background: "#FFFFFF", color: "red" }} onClick={() => setOpen(false)}>
              Cancel
            </Button>

          </Stack>
        </Box>
      </Stack>
    );
  };



  return (
    <Box sx={{ p: 3 }}>
     
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Save segment
      </Button>

      <CommonDrawer
        openDrawer={open}
        setOpenDrawer={setOpen}
        content={drawerContent}
        title={"Saving Segment"}
      />
    </Box>
  );
}
