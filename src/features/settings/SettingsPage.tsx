import {
  Box,
  Button,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
  Typography,
  Switch,
  FormControlLabel,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

import { useRef, type ChangeEvent } from "react";

import { useSettings } from "../../context/SettingsContext";
import { useBackgroundImages } from "../../context/BackgroundImagesContext";

interface SettingsPageProps {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: SettingsPageProps) {
  const { settings, updateSettings, resetSettings } = useSettings();

  const { images, isLoading, addImage, removeImage } = useBackgroundImages();

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* =========================
     اسم المسجد
  ========================= */

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      name: event.target.value,
    });
  };

  /* =========================
     رفع الصور
  ========================= */

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;

    if (!files || files.length === 0) {
      return;
    }

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        continue;
      }

      try {
        const image = await addImage(file);

        const exists = settings.background.images.some(
          (item) => item.id === image.id,
        );

        if (!exists) {
          updateSettings({
            background: {
              ...settings.background,
              images: [
                ...settings.background.images,
                {
                  id: image.id,
                  name: image.name,
                },
              ],
            },
          });
        }
      } catch (error) {
        console.error("Failed to upload image:", error);
      }
    }

    event.target.value = "";
  };

  /* =========================
     استخدام صورة
  ========================= */

  const handleUseImage = (image: { id: string; name: string }) => {
    const exists = settings.background.images.some(
      (item) => item.id === image.id,
    );

    if (exists) {
      return;
    }

    updateSettings({
      background: {
        ...settings.background,
        images: [...settings.background.images, image],
      },
    });
  };

  /* =========================
     حذف صورة
  ========================= */

  const handleDeleteImage = async (id: string) => {
    try {
      await removeImage(id);

      updateSettings({
        background: {
          ...settings.background,
          images: settings.background.images.filter((image) => image.id !== id),
        },
      });
    } catch (error) {
      console.error("Failed to delete image:", error);
    }
  };

  /* =========================
     إزالة الصورة من الاستخدام
  ========================= */

  const handleRemoveFromSettings = (id: string) => {
    updateSettings({
      background: {
        ...settings.background,
        images: settings.background.images.filter((image) => image.id !== id),
      },
    });
  };

  /* =========================
     مدة تبديل الخلفية
  ========================= */

  const handleBackgroundIntervalChange = (value: number) => {
    updateSettings({
      background: {
        ...settings.background,
        interval: value,
      },
    });
  };

  /* =========================
     شفافية الخلفية
  ========================= */

  const handleOverlayChange = (value: number) => {
    updateSettings({
      background: {
        ...settings.background,
        overlay: value,
      },
    });
  };

  /* =========================
     موضع الخلفية
  ========================= */

  const handlePositionChange = (value: string) => {
    updateSettings({
      background: {
        ...settings.background,
        position: value,
      },
    });
  };

  /* =========================
     لون الخلفية
  ========================= */

  const handleBackgroundColorChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    updateSettings({
      background: {
        ...settings.background,
        color: event.target.value,
      },
    });
  };

  /* =========================
     مدة الأذان
  ========================= */

  const handleAdhanDurationChange = (value: number) => {
    updateSettings({
      display: {
        ...settings.display,
        adhanDuration: value,
      },
    });
  };

  /* =========================
     مدة عرض شاشة الإقامة
  ========================= */

  const handleIqamaDisplayDurationChange = (value: number) => {
    updateSettings({
      display: {
        ...settings.display,
        iqamaDisplayDuration: value,
      },
    });
  };

  /* =========================
     مدة إقامة صلاة
  ========================= */

  const handleIqamaChange = (
    prayer: "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha",
    value: number,
  ) => {
    updateSettings({
      iqama: {
        ...settings.iqama,
        [prayer]: value,
      },
    });
  };

  /* =========================
     اللون الأساسي
  ========================= */

  const handlePrimaryColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      theme: {
        ...settings.theme,
        primary: event.target.value,
      },
    });
  };

  /* =========================
     لون النص
  ========================= */

  const handleTextColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      theme: {
        ...settings.theme,
        text: event.target.value,
      },
    });
  };

  /* =========================
     لون اللوحات
  ========================= */

  const handlePanelColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateSettings({
      theme: {
        ...settings.theme,
        panel: event.target.value,
      },
    });
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",

        boxSizing: "border-box",

        p: {
          xs: 2,
          md: 4,
          lg: 5,
        },

        direction: "rtl",

        overflowX: "hidden",
        overflowY: "auto",

        scrollbarWidth: "thin",

        "&::-webkit-scrollbar": {
          width: 8,
        },

        "&::-webkit-scrollbar-thumb": {
          backgroundColor: "rgba(255,255,255,0.25)",
          borderRadius: 4,
        },

        "&::-webkit-scrollbar-track": {
          backgroundColor: "transparent",
        },
      }}
    >
      {/* =========================
          Header
      ========================= */}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 4,
        }}
      >
        <Typography
          sx={{
            fontSize: {
              xs: 28,
              md: 40,
              lg: 48,
            },
            fontWeight: 800,
          }}
        >
          إعدادات MIHRAB
        </Typography>

        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          sx={{
            color: "inherit",
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          العودة
        </Button>
      </Box>

      {/* =========================
          معلومات المسجد
      ========================= */}

      <Box
        sx={{
          mb: 4,
          p: {
            xs: 2,
            md: 3,
          },
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.65)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 2,
          }}
        >
          معلومات المسجد
        </Typography>

        <TextField
          fullWidth
          label="اسم المسجد"
          value={settings.name}
          onChange={handleNameChange}
        />
      </Box>

      {/* =========================
          الخلفيات
      ========================= */}

      <Box
        sx={{
          mb: 4,
          p: {
            xs: 2,
            md: 3,
          },
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.75)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 1,
          }}
        >
          خلفيات الشاشة
        </Typography>

        <Typography
          sx={{
            opacity: 0.65,
            mb: 3,
          }}
        >
          يمكنك رفع عدة صور واستخدامها بالتناوب.
        </Typography>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleUpload}
        />

        <Button
          variant="contained"
          startIcon={<ImageIcon />}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            mb: 3,
          }}
        >
          رفع صور الخلفية
        </Button>

        {isLoading ? (
          <Typography>جاري تحميل الخلفيات...</Typography>
        ) : images.length === 0 ? (
          <Typography
            sx={{
              opacity: 0.5,
            }}
          >
            لم تتم إضافة أي خلفيات بعد.
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 2,
            }}
          >
            {images.map((image) => {
              const selected = settings.background.images.some(
                (item) => item.id === image.id,
              );

              return (
                <Box
                  key={image.id}
                  sx={{
                    position: "relative",
                    borderRadius: 3,
                    overflow: "hidden",
                    border: selected
                      ? "2px solid #22C55E"
                      : "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <Box
                    component="img"
                    src={image.url}
                    alt={image.name}
                    sx={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      display: "block",
                    }}
                  />

                  <Box
                    sx={{
                      p: 1.5,
                    }}
                  >
                    <Typography
                      noWrap
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {image.name}
                    </Typography>

                    {selected && (
                      <Typography
                        sx={{
                          color: "#22C55E",
                          fontSize: 13,
                          mt: 0.5,
                        }}
                      >
                        مفعلة
                      </Typography>
                    )}

                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        mt: 1.5,
                      }}
                    >
                      {!selected ? (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleUseImage(image)}
                        >
                          استخدام
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleRemoveFromSettings(image.id)}
                        >
                          إلغاء الاستخدام
                        </Button>
                      )}

                      <Button
                        size="small"
                        color="error"
                        variant="outlined"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteImage(image.id)}
                      >
                        حذف
                      </Button>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}

        <Divider
          sx={{
            my: 4,
            borderColor: "rgba(255,255,255,0.1)",
          }}
        />

        {/* مدة الخلفية */}

        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 700,
            mb: 2,
          }}
        >
          مدة عرض كل خلفية
        </Typography>

        <FormControl
          fullWidth
          sx={{
            maxWidth: 400,
            mb: 3,
          }}
        >
          <InputLabel>مدة التبديل</InputLabel>

          <Select
            value={settings.background.interval}
            label="مدة التبديل"
            onChange={(event) =>
              handleBackgroundIntervalChange(Number(event.target.value))
            }
          >
            <MenuItem value={5 * 60}>كل 5 دقائق</MenuItem>

            <MenuItem value={15 * 60}>كل 15 دقيقة</MenuItem>

            <MenuItem value={30 * 60}>كل 30 دقيقة</MenuItem>

            <MenuItem value={60 * 60}>كل ساعة</MenuItem>
          </Select>
        </FormControl>

        {/* شفافية الخلفية */}

        <Typography
          sx={{
            fontSize: 18,
            fontWeight: 600,
            mb: 1,
          }}
        >
          شفافية طبقة الخلفية
        </Typography>

        <Box
          sx={{
            maxWidth: 500,
            mb: 3,
          }}
        >
          <Slider
            value={settings.background.overlay}
            min={0}
            max={0.8}
            step={0.01}
            valueLabelDisplay="auto"
            valueLabelFormat={(value) => `${Math.round(value * 100)}%`}
            onChange={(_, value) =>
              handleOverlayChange(Array.isArray(value) ? value[0] : value)
            }
          />
        </Box>

        {/* موضع الصورة */}

        <FormControl
          fullWidth
          sx={{
            maxWidth: 400,
            mb: 3,
          }}
        >
          <InputLabel>موضع الصورة</InputLabel>

          <Select
            value={settings.background.position}
            label="موضع الصورة"
            onChange={(event) => handlePositionChange(event.target.value)}
          >
            <MenuItem value="center">وسط</MenuItem>

            <MenuItem value="top">أعلى</MenuItem>

            <MenuItem value="bottom">أسفل</MenuItem>

            <MenuItem value="left">يسار</MenuItem>

            <MenuItem value="right">يمين</MenuItem>
          </Select>
        </FormControl>

        {/* لون الخلفية */}

        <TextField
          label="لون الخلفية"
          type="color"
          value={settings.background.color}
          onChange={handleBackgroundColorChange}
          sx={{
            width: 180,
          }}
        />
      </Box>
      <Divider
        sx={{
          mb: 4,
          borderColor: "rgba(255,255,255,0.1)",
        }}
      />

      {/* =========================
    شريط الأذكار والأحاديث
========================= */}

      <Box
        sx={{
          mb: 4,
          p: {
            xs: 2,
            md: 3,
          },
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.65)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography
            sx={{
              fontSize: {
                xs: 22,
                md: 28,
              },
              fontWeight: 700,
              mb: 1,
            }}
          >
            شريط الأذكار والأحاديث
          </Typography>

          <Typography
            sx={{
              opacity: 0.65,
              mb: 3,
            }}
          >
            عرض الأذكار والأحاديث بشكل ديناميكي أسفل الشاشة.
          </Typography>

          {/* تفعيل الشريط */}

          <FormControlLabel
            control={
              <Switch
                checked={settings.dhikr.enabled}
                onChange={(event) =>
                  updateSettings({
                    dhikr: {
                      ...settings.dhikr,
                      enabled: event.target.checked,
                    },
                  })
                }
              />
            }
            label="تفعيل شريط الأذكار والأحاديث"
            sx={{
              mb: 3,
              display: "flex",
              justifyContent: "flex-start",
              gap: 1,
            }}
          />

          {settings.dhikr.enabled && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                },
                gap: 3,
                maxWidth: 800,
              }}
            >
              {/* نوع المحتوى */}

              <FormControl fullWidth>
                <InputLabel>نوع المحتوى</InputLabel>

                <Select
                  value={settings.dhikr.contentType}
                  label="نوع المحتوى"
                  onChange={(event) =>
                    updateSettings({
                      dhikr: {
                        ...settings.dhikr,
                        contentType: event.target.value as
                          | "dhikr"
                          | "hadith"
                          | "mixed",
                      },
                    })
                  }
                >
                  <MenuItem value="dhikr">أذكار فقط</MenuItem>

                  <MenuItem value="hadith">أحاديث فقط</MenuItem>

                  <MenuItem value="mixed">أذكار وأحاديث</MenuItem>
                </Select>
              </FormControl>

              {/* مدة عرض النص */}

              <Box>
                <Typography gutterBottom>
                  مدة عرض كل نص:{" "}
                  <strong>{settings.dhikr.interval} ثانية</strong>
                </Typography>

                <Slider
                  value={settings.dhikr.interval}
                  min={5}
                  max={120}
                  step={5}
                  valueLabelDisplay="auto"
                  onChange={(_, value) =>
                    updateSettings({
                      dhikr: {
                        ...settings.dhikr,
                        interval: value as number,
                      },
                    })
                  }
                />
              </Box>

              {/* حجم الخط */}

              <Box>
                <Typography gutterBottom>
                  حجم الخط: <strong>{settings.dhikr.fontSize}px</strong>
                </Typography>

                <Slider
                  value={settings.dhikr.fontSize}
                  min={14}
                  max={42}
                  step={2}
                  valueLabelDisplay="auto"
                  onChange={(_, value) =>
                    updateSettings({
                      dhikr: {
                        ...settings.dhikr,
                        fontSize: value as number,
                      },
                    })
                  }
                />
              </Box>

              {/* إظهار المصدر */}

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.dhikr.showSource}
                    onChange={(event) =>
                      updateSettings({
                        dhikr: {
                          ...settings.dhikr,
                          showSource: event.target.checked,
                        },
                      })
                    }
                  />
                }
                label="إظهار مصدر الحديث أو الذكر"
              />

              {/* لون النص */}

              <TextField
                label="لون النص"
                type="color"
                value={settings.dhikr.textColor}
                onChange={(event) =>
                  updateSettings({
                    dhikr: {
                      ...settings.dhikr,
                      textColor: event.target.value,
                    },
                  })
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />

              {/* لون الخلفية */}

              <TextField
                label="لون خلفية الشريط"
                type="color"
                value={settings.dhikr.backgroundColor}
                onChange={(event) =>
                  updateSettings({
                    dhikr: {
                      ...settings.dhikr,
                      backgroundColor: event.target.value,
                    },
                  })
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Box>
          )}
        </Box>

        {/* =========================
          الأذان والإقامة
      ========================= */}
      </Box>
      <Box
        sx={{
          mb: 4,
          p: {
            xs: 2,
            md: 3,
          },
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.65)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 3,
          }}
        >
          الأذان والإقامة
        </Typography>

        {/* مدد العرض */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <TextField
            fullWidth
            label="مدة عرض الأذان"
            type="number"
            value={settings.display.adhanDuration}
            onChange={(event) =>
              handleAdhanDurationChange(Number(event.target.value))
            }
            inputProps={{
              min: 1,
              max: 30,
            }}
            helperText="بالدقائق"
          />

          <TextField
            fullWidth
            label="مدة عرض شاشة الإقامة"
            type="number"
            value={settings.display.iqamaDisplayDuration}
            onChange={(event) =>
              handleIqamaDisplayDurationChange(Number(event.target.value))
            }
            inputProps={{
              min: 1,
              max: 30,
            }}
            helperText="بالدقائق"
          />
        </Box>
        <FormControlLabel
          control={
            <Switch
              checked={settings.display.showIqamaInPrayerCards}
              onChange={(event) =>
                updateSettings({
                  display: {
                    ...settings.display,
                    showIqamaInPrayerCards: event.target.checked,
                  },
                })
              }
            />
          }
          label="إظهار وقت الإقامة داخل بطاقات الصلاة"
        />
        <Divider
          sx={{
            mb: 3,
            borderColor: "rgba(255,255,255,0.1)",
          }}
        />

        {/* أوقات الإقامة */}

        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 700,
            mb: 1,
          }}
        >
          وقت الإقامة لكل صلاة
        </Typography>

        <Typography
          sx={{
            opacity: 0.6,
            mb: 3,
          }}
        >
          حدد عدد الدقائق من بداية وقت الصلاة حتى موعد الإقامة.
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          <TextField
            label="إقامة الفجر"
            type="number"
            value={settings.iqama.Fajr}
            onChange={(event) =>
              handleIqamaChange("Fajr", Number(event.target.value))
            }
            inputProps={{
              min: 0,
              max: 60,
            }}
            helperText="بالدقائق"
          />

          <TextField
            label="إقامة الظهر"
            type="number"
            value={settings.iqama.Dhuhr}
            onChange={(event) =>
              handleIqamaChange("Dhuhr", Number(event.target.value))
            }
            inputProps={{
              min: 0,
              max: 60,
            }}
            helperText="بالدقائق"
          />

          <TextField
            label="إقامة العصر"
            type="number"
            value={settings.iqama.Asr}
            onChange={(event) =>
              handleIqamaChange("Asr", Number(event.target.value))
            }
            inputProps={{
              min: 0,
              max: 60,
            }}
            helperText="بالدقائق"
          />

          <TextField
            label="إقامة المغرب"
            type="number"
            value={settings.iqama.Maghrib}
            onChange={(event) =>
              handleIqamaChange("Maghrib", Number(event.target.value))
            }
            inputProps={{
              min: 0,
              max: 60,
            }}
            helperText="بالدقائق"
          />

          <TextField
            label="إقامة العشاء"
            type="number"
            value={settings.iqama.Isha}
            onChange={(event) =>
              handleIqamaChange("Isha", Number(event.target.value))
            }
            inputProps={{
              min: 0,
              max: 60,
            }}
            helperText="بالدقائق"
          />
        </Box>
      </Box>

      {/* =========================
          الألوان
      ========================= */}

      <Box
        sx={{
          mb: 4,
          p: {
            xs: 2,
            md: 3,
          },
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.65)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 3,
          }}
        >
          ألوان الواجهة
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          <TextField
            label="اللون الأساسي"
            type="color"
            value={settings.theme.primary}
            onChange={handlePrimaryColorChange}
          />

          <TextField
            label="لون النص"
            type="color"
            value={settings.theme.text}
            onChange={handleTextColorChange}
          />

          <TextField
            label="لون اللوحات"
            value={settings.theme.panel}
            onChange={handlePanelColorChange}
            helperText="مثال: rgba(15,23,42,0.42)"
          />
        </Box>
      </Box>

      {/* =========================
          إعادة الإعدادات
      ========================= */}

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-start",
          pb: 5,
        }}
      >
        <Button
          color="error"
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={resetSettings}
        >
          إعادة الإعدادات الافتراضية
        </Button>
      </Box>
    </Box>
  );
}
