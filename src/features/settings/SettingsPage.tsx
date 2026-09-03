import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

import {
  useSettings,
  type DhikrCategory,
  type DhikrScheduleRule,
  type PrayerName,
} from "../../context/SettingsContext";

import { useBackgroundImages } from "../../context/BackgroundImagesContext";

import {
  COUNTRIES,
  searchCities,
  type CityResult,
} from "../../services/geo.service";

/* =========================================================
   Props
========================================================= */

interface SettingsPageProps {
  onBack: () => void;
}

/* =========================================================
   Timezones
========================================================= */

const TIMEZONES = [
  {
    value: "Asia/Hebron",
    label: "فلسطين — القدس / الخليل",
  },
  {
    value: "Asia/Jerusalem",
    label: "فلسطين — القدس",
  },
  {
    value: "Asia/Amman",
    label: "الأردن — عمّان",
  },
  {
    value: "Asia/Beirut",
    label: "لبنان — بيروت",
  },
  {
    value: "Asia/Damascus",
    label: "سوريا — دمشق",
  },
  {
    value: "Asia/Riyadh",
    label: "السعودية — الرياض",
  },
  {
    value: "Asia/Kuwait",
    label: "الكويت — الكويت",
  },
  {
    value: "Asia/Qatar",
    label: "قطر — الدوحة",
  },
  {
    value: "Asia/Dubai",
    label: "الإمارات — دبي",
  },
  {
    value: "Africa/Cairo",
    label: "مصر — القاهرة",
  },
  {
    value: "Europe/Istanbul",
    label: "تركيا — إسطنبول",
  },
  {
    value: "Europe/London",
    label: "بريطانيا — لندن",
  },
  {
    value: "Europe/Paris",
    label: "فرنسا — باريس",
  },
  {
    value: "Europe/Berlin",
    label: "ألمانيا — برلين",
  },
  {
    value: "America/New_York",
    label: "أمريكا — نيويورك",
  },
  {
    value: "America/Chicago",
    label: "أمريكا — شيكاغو",
  },
  {
    value: "America/Denver",
    label: "أمريكا — دنفر",
  },
  {
    value: "America/Los_Angeles",
    label: "أمريكا — لوس أنجلوس",
  },
  {
    value: "Asia/Tokyo",
    label: "اليابان — طوكيو",
  },
  {
    value: "Australia/Sydney",
    label: "أستراليا — سيدني",
  },
];

/* =========================================================
   Helpers
========================================================= */

const CATEGORY_OPTIONS: Array<{
  value: DhikrCategory;
  label: string;
}> = [
  {
    value: "general",
    label: "أذكار عامة",
  },
  {
    value: "morning",
    label: "أذكار الصباح",
  },
  {
    value: "evening",
    label: "أذكار المساء",
  },
  {
    value: "afterPrayer",
    label: "أذكار ما بعد الصلاة",
  },
  {
    value: "hadith",
    label: "أحاديث",
  },
];

const PRAYER_OPTIONS: Array<{
  value: PrayerName;
  label: string;
}> = [
  {
    value: "Fajr",
    label: "الفجر",
  },
  {
    value: "Dhuhr",
    label: "الظهر",
  },
  {
    value: "Asr",
    label: "العصر",
  },
  {
    value: "Maghrib",
    label: "المغرب",
  },
  {
    value: "Isha",
    label: "العشاء",
  },
];

function sectionSx() {
  return {
    mb: 3,
    p: {
      xs: 2,
      md: 3,
    },
    borderRadius: 3,
    backgroundColor: "rgba(15,23,42,0.72)",
    border: "1px solid rgba(255,255,255,0.1)",
  };
}

function numericValue(value: string, min: number, max: number): number {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return min;
  }

  return Math.min(max, Math.max(min, number));
}

/* =========================================================
   Component
========================================================= */

export default function SettingsPage({ onBack }: SettingsPageProps) {
  const { settings, updateSettings, resetSettings } = useSettings();

  const { images, isLoading, addImage, removeImage, toggleImage } =
    useBackgroundImages();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const pageRef = useRef<HTMLDivElement>(null);

  /* =======================================================
     City
  ======================================================= */

  const [citySearch, setCitySearch] = useState(settings.location.city);

  const [cityOptions, setCityOptions] = useState<CityResult[]>([]);

  const [isSearchingCity, setIsSearchingCity] = useState(false);

  const selectedCountry = useMemo(
    () =>
      COUNTRIES.find((item) => item.code === settings.location.countryCode) ??
      null,
    [settings.location.countryCode],
  );

  /* =======================================================
     City Search
  ======================================================= */

  useEffect(() => {
    if (citySearch.trim().length < 2) {
      setCityOptions([]);
      setIsSearchingCity(false);
      return;
    }

    let cancelled = false;

    setIsSearchingCity(true);

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchCities(
          citySearch,
          settings.location.countryCode,
        );

        if (!cancelled) {
          setCityOptions(results);
        }
      } catch (error) {
        console.error("Failed to search cities:", error);

        if (!cancelled) {
          setCityOptions([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearchingCity(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [citySearch, settings.location.countryCode]);

  /* =======================================================
     Android TV Keyboard Navigation
  ======================================================= */

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;

    /*
     * Don't interfere with normal
     * text editing.
     */
    if (target.matches("input, textarea") && event.key !== "Escape") {
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    /*
     * Sliders and native MUI controls
     * need their own arrow handling.
     */
    if (target.getAttribute("role") === "slider") {
      return;
    }

    const focusable = Array.from(
      pageRef.current?.querySelectorAll<HTMLElement>(
        [
          "button:not([disabled])",
          "input:not([disabled])",
          "[role='button']:not([aria-disabled='true'])",
          "[role='combobox']",
          "[role='slider']",
          "[role='switch']",
        ].join(","),
      ) ?? [],
    ).filter((element) => element.offsetParent !== null);

    const currentIndex = focusable.indexOf(target);

    if (currentIndex < 0) {
      return;
    }

    event.preventDefault();

    const direction = event.key === "ArrowDown" ? 1 : -1;

    const nextIndex = Math.min(
      focusable.length - 1,
      Math.max(0, currentIndex + direction),
    );

    focusable[nextIndex]?.focus();
  };

  const handleFocusCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;

    const interactive = target.closest(
      [
        "button",
        "input",
        "textarea",
        "[role='button']",
        "[role='combobox']",
        "[role='slider']",
        "[role='switch']",
      ].join(","),
    ) as HTMLElement | null;

    if (!interactive) {
      return;
    }

    window.setTimeout(() => {
      interactive.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
    }, 80);
  };

  /* =======================================================
     Location
  ======================================================= */

  const handleCountryChange = (code: string) => {
    const country = COUNTRIES.find((item) => item.code === code);

    if (!country) {
      return;
    }

    updateSettings({
      location: {
        ...settings.location,

        country: country.nameAr,

        countryCode: country.code,
      },
    });

    setCitySearch("");
    setCityOptions([]);
  };

  const handleCitySelect = (city: CityResult | null) => {
    if (!city) {
      return;
    }

    setCitySearch(city.name);

    updateSettings({
      location: {
        ...settings.location,

        city: city.name,

        latitude: city.latitude,

        longitude: city.longitude,

        countryCode: settings.location.countryCode || city.countryCode || "",

        country: settings.location.country || city.country || "",
      },
    });
  };

  /* =======================================================
     Images
  ======================================================= */

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;

    if (!files || files.length === 0) {
      return;
    }

    /*
     * نضيف الصور واحدة تلو الأخرى.
     * addImage يقوم بضغط الصورة قبل تخزينها.
     */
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

    /*
     * يسمح Android WebView باختيار نفس الصورة
     * مرة أخرى إذا أراد المستخدم ذلك.
     */
    event.target.value = "";
  };

  const handleUseImage = (image: {
    id: string;
    name: string;
    enabled: boolean;
  }) => {
    if (settings.background.images.some((item) => item.id === image.id)) {
      return;
    }

    if (!image.enabled) {
      void toggleImage(image.id);
    }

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
  };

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

  const handleRemoveFromSettings = (id: string) => {
    const image = images.find((item) => item.id === id);

    if (image?.enabled) {
      void toggleImage(id);
    }

    updateSettings({
      background: {
        ...settings.background,

        images: settings.background.images.filter((item) => item.id !== id),
      },
    });
  };

  /* =======================================================
     Dhikr Update
  ======================================================= */

  const updateDhikr = (updates: Partial<typeof settings.dhikr>) => {
    updateSettings({
      dhikr: {
        ...settings.dhikr,
        ...updates,
      },
    });
  };

  const toggleCategory = (category: DhikrCategory) => {
    const current = settings.dhikr.categories;

    const categories = current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category];

    updateDhikr({
      categories,
    });
  };

  /* =======================================================
     Schedule
  ======================================================= */

  const updateScheduleRule = (
    id: string,
    updates: Partial<DhikrScheduleRule>,
  ) => {
    updateDhikr({
      schedule: settings.dhikr.schedule.map((rule) =>
        rule.id === id
          ? {
              ...rule,
              ...updates,
            }
          : rule,
      ),
    });
  };

  const addScheduleRule = () => {
    const rule: DhikrScheduleRule = {
      id: `custom-${Date.now()}`,

      enabled: true,

      name: "قاعدة جديدة",

      category: "general",

      trigger: "timeRange",

      startTime: "12:00",

      durationMinutes: 10,

      afterIqamaDurationMinutes: 15,
    };

    updateDhikr({
      schedule: [...settings.dhikr.schedule, rule],
    });
  };

  const removeScheduleRule = (id: string) => {
    updateDhikr({
      schedule: settings.dhikr.schedule.filter((rule) => rule.id !== id),
    });
  };

  /* =======================================================
     Render
  ======================================================= */

  return (
    <Box
      ref={pageRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onFocusCapture={handleFocusCapture}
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

        scrollBehavior: "smooth",

        background: "rgba(2,6,23,0.35)",

        "& button:focus-visible, & [role='button']:focus-visible, & [role='combobox']:focus-visible":
          {
            outline: "4px solid #22C55E",

            outlineOffset: 4,

            boxShadow: "0 0 0 8px rgba(34,197,94,0.20)",
          },

        "& input:focus-visible, & textarea:focus-visible": {
          outline: "3px solid #22C55E",

          outlineOffset: 2,
        },

        "& [role='slider']:focus-visible": {
          outline: "none",

          boxShadow: "0 0 0 10px rgba(34,197,94,0.25)",
        },

        "& .MuiInputBase-root": {
          minHeight: 56,
        },

        "& .MuiButton-root": {
          minHeight: 54,

          fontSize: 17,
        },

        "& .MuiMenuItem-root": {
          minHeight: 54,

          fontSize: 18,
        },

        "& .MuiFormControlLabel-label": {
          fontSize: 17,
        },
      }}
    >
      {/* ===================================================
          HEADER
      =================================================== */}

      <Box
        sx={{
          display: "flex",

          alignItems: "center",

          justifyContent: "space-between",

          gap: 2,

          mb: 3,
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
        >
          العودة
        </Button>
      </Box>

      {/* ===================================================
          MOSQUE
      =================================================== */}

      <Box sx={sectionSx()}>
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
          onChange={(event) =>
            updateSettings({
              name: event.target.value,
            })
          }
          inputProps={{
            dir: "rtl",
            lang: "ar",
          }}
        />
      </Box>

      {/* ===================================================
          LOCATION
      =================================================== */}

      <Box sx={sectionSx()}>
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 1,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <LocationOnIcon
            sx={{
              color: settings.theme.primary,
            }}
          />
          الموقع
        </Typography>

        <Typography
          sx={{
            opacity: 0.65,
            mb: 3,
          }}
        >
          اختر الدولة والمدينة والمنطقة الزمنية لحساب المواقيت بشكل صحيح.
        </Typography>

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr",
            },

            gap: 2,
          }}
        >
          <FormControl fullWidth>
            <InputLabel>الدولة</InputLabel>

            <Select
              value={settings.location.countryCode}
              label="الدولة"
              onChange={(event) => handleCountryChange(event.target.value)}
            >
              {COUNTRIES.map((country) => (
                <MenuItem key={country.code} value={country.code}>
                  {country.nameAr}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Autocomplete
            options={cityOptions}
            loading={isSearchingCity}
            filterOptions={(options) => options}
            getOptionLabel={(option) =>
              typeof option === "string"
                ? option
                : `${option.name}${option.admin1 ? `، ${option.admin1}` : ""}`
            }
            inputValue={citySearch}
            onInputChange={(_, value) => setCitySearch(value)}
            onChange={(_, value) => handleCitySelect(value)}
            noOptionsText={
              citySearch.trim().length < 2
                ? "اكتب اسم المدينة للبحث"
                : "لا توجد نتائج"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="المدينة"
                placeholder="اكتب اسم المدينة بالعربية أو الإنجليزية..."
                inputProps={{
                  ...params.inputProps,
                  dir: "rtl",
                  lang: "ar",
                }}
                InputProps={{
                  ...params.InputProps,

                  endAdornment: (
                    <>
                      {isSearchingCity ? <CircularProgress size={18} /> : null}

                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <FormControl fullWidth>
            <InputLabel>المنطقة الزمنية</InputLabel>

            <Select
              value={settings.location.timezone}
              label="المنطقة الزمنية"
              onChange={(event) =>
                updateSettings({
                  location: {
                    ...settings.location,

                    timezone: event.target.value,
                  },
                })
              }
            >
              {TIMEZONES.map((timezone) => (
                <MenuItem key={timezone.value} value={timezone.value}>
                  {timezone.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Typography
          sx={{
            mt: 2,
            opacity: 0.5,
          }}
        >
          الموقع الحالي: {settings.location.city || "غير محدد"}
          {selectedCountry ? `، ${selectedCountry.nameAr}` : ""}
        </Typography>
      </Box>

      {/* ===================================================
          BACKGROUND
      =================================================== */}

      <Box sx={sectionSx()}>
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
          sx={{ mb: 3 }}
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

              gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",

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
                        flexWrap: "wrap",
                      }}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() =>
                          selected
                            ? handleRemoveFromSettings(image.id)
                            : handleUseImage(image)
                        }
                      >
                        {selected ? "إلغاء الاستخدام" : "استخدام"}
                      </Button>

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

        <Typography
          sx={{
            fontWeight: 700,
            mb: 1,
          }}
        >
          مدة عرض الخلفية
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
              updateSettings({
                background: {
                  ...settings.background,

                  interval: Number(event.target.value),
                },
              })
            }
          >
            <MenuItem value={300}>كل 5 دقائق</MenuItem>

            <MenuItem value={900}>كل 15 دقيقة</MenuItem>

            <MenuItem value={1800}>كل 30 دقيقة</MenuItem>

            <MenuItem value={3600}>كل ساعة</MenuItem>
          </Select>
        </FormControl>

        <Typography
          sx={{
            fontWeight: 700,
            mb: 1,
          }}
        >
          شفافية طبقة الخلفية
        </Typography>

        <Slider
          value={settings.background.overlay}
          min={0}
          max={0.8}
          step={0.01}
          valueLabelDisplay="auto"
          valueLabelFormat={(value) => `${Math.round(value * 100)}%`}
          onChange={(_, value) =>
            updateSettings({
              background: {
                ...settings.background,

                overlay: Array.isArray(value) ? value[0] : value,
              },
            })
          }
        />

        <FormControl
          fullWidth
          sx={{
            maxWidth: 400,
            mt: 2,
          }}
        >
          <InputLabel>موضع الصورة</InputLabel>

          <Select
            value={settings.background.position}
            label="موضع الصورة"
            onChange={(event) =>
              updateSettings({
                background: {
                  ...settings.background,

                  position: event.target.value,
                },
              })
            }
          >
            <MenuItem value="center">وسط</MenuItem>

            <MenuItem value="top">أعلى</MenuItem>

            <MenuItem value="bottom">أسفل</MenuItem>

            <MenuItem value="left">يسار</MenuItem>

            <MenuItem value="right">يمين</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="لون الخلفية"
          type="color"
          value={settings.background.color}
          onChange={(event) =>
            updateSettings({
              background: {
                ...settings.background,

                color: event.target.value,
              },
            })
          }
          sx={{
            mt: 3,
            width: 180,
          }}
        />
      </Box>

      {/* ===================================================
          DHIKR
      =================================================== */}

      <Box sx={sectionSx()}>
        <Typography
          sx={{
            fontSize: 26,
            fontWeight: 800,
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
          تحكم كامل بمحتوى الشريط وطريقة ظهوره والجدول الزمني.
        </Typography>

        <FormControlLabel
          control={
            <Switch
              checked={settings.dhikr.enabled}
              onChange={(event) =>
                updateDhikr({
                  enabled: event.target.checked,
                })
              }
            />
          }
          label="تفعيل شريط الأذكار والأحاديث"
          sx={{ mb: 3 }}
        />

        {settings.dhikr.enabled && (
          <>
            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  md: "1fr 1fr",
                },

                gap: 3,
              }}
            >
              <FormControl fullWidth>
                <InputLabel>نوع المحتوى</InputLabel>

                <Select
                  value={settings.dhikr.contentType}
                  label="نوع المحتوى"
                  onChange={(event) =>
                    updateDhikr({
                      contentType: event.target.value as
                        | "dhikr"
                        | "hadith"
                        | "mixed",
                    })
                  }
                >
                  <MenuItem value="dhikr">أذكار فقط</MenuItem>

                  <MenuItem value="hadith">أحاديث فقط</MenuItem>

                  <MenuItem value="mixed">أذكار وأحاديث</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography>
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
                    updateDhikr({
                      interval: Array.isArray(value) ? value[0] : value,
                    })
                  }
                />
              </Box>

              <Box>
                <Typography>
                  حجم الخط:{" "}
                  <strong>
                    {settings.dhikr.fontSize}
                    px
                  </strong>
                </Typography>

                <Slider
                  value={settings.dhikr.fontSize}
                  min={14}
                  max={42}
                  step={2}
                  valueLabelDisplay="auto"
                  onChange={(_, value) =>
                    updateDhikr({
                      fontSize: Array.isArray(value) ? value[0] : value,
                    })
                  }
                />
              </Box>

              <Box>
                <Typography>
                  ارتفاع الشريط:{" "}
                  <strong>
                    {settings.dhikr.height}
                    px
                  </strong>
                </Typography>

                <Slider
                  value={settings.dhikr.height}
                  min={48}
                  max={140}
                  step={2}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(value) => `${value}px`}
                  onChange={(_, value) =>
                    updateDhikr({
                      height: Array.isArray(value) ? value[0] : value,
                    })
                  }
                />
              </Box>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={settings.dhikr.showSource}
                  onChange={(event) =>
                    updateDhikr({
                      showSource: event.target.checked,
                    })
                  }
                />
              }
              label="إظهار مصدر الذكر أو الحديث"
              sx={{
                mt: 2,
              }}
            />

            <Divider
              sx={{
                my: 3,
                borderColor: "rgba(255,255,255,0.1)",
              }}
            />

            {/* =================================================
                FILTER
            ================================================= */}

            <Typography
              sx={{
                fontSize: 21,
                fontWeight: 700,
                mb: 1,
              }}
            >
              فلترة المحتوى
            </Typography>

            <Typography
              sx={{
                opacity: 0.6,
                mb: 2,
              }}
            >
              حدد أنواع المحتوى التي يسمح للشريط بعرضها.
            </Typography>

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "repeat(3,1fr)",
                },

                gap: 1,
              }}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Switch
                      checked={settings.dhikr.categories.includes(option.value)}
                      onChange={() => toggleCategory(option.value)}
                    />
                  }
                  label={option.label}
                />
              ))}
            </Box>

            <Divider
              sx={{
                my: 3,
                borderColor: "rgba(255,255,255,0.1)",
              }}
            />

            {/* =================================================
                SCHEDULE
            ================================================= */}

            <Box
              sx={{
                display: "flex",

                alignItems: "center",

                justifyContent: "space-between",

                gap: 2,

                mb: 2,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: 21,
                    fontWeight: 700,
                  }}
                >
                  الجدول الزمني
                </Typography>

                <Typography
                  sx={{
                    opacity: 0.6,
                  }}
                >
                  يمكن للشريط تغيير نوع المحتوى تلقائياً حسب الوقت.
                </Typography>
              </Box>

              <Switch
                checked={settings.dhikr.scheduleEnabled}
                onChange={(event) =>
                  updateDhikr({
                    scheduleEnabled: event.target.checked,
                  })
                }
              />
            </Box>

            {settings.dhikr.scheduleEnabled && (
              <>
                {settings.dhikr.schedule.map((rule) => (
                  <Box
                    key={rule.id}
                    sx={{
                      p: 2,

                      mb: 2,

                      borderRadius: 2,

                      backgroundColor: "rgba(255,255,255,0.04)",

                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <Box
                      sx={{
                        display: "grid",

                        gridTemplateColumns: {
                          xs: "1fr",
                          md: "2fr 1fr 1fr",
                        },

                        gap: 2,
                      }}
                    >
                      <TextField
                        label="اسم القاعدة"
                        value={rule.name}
                        onChange={(event) =>
                          updateScheduleRule(rule.id, {
                            name: event.target.value,
                          })
                        }
                        inputProps={{
                          dir: "rtl",
                          lang: "ar",
                        }}
                      />

                      <FormControl fullWidth>
                        <InputLabel>نوع المحتوى</InputLabel>

                        <Select
                          value={rule.category}
                          label="نوع المحتوى"
                          onChange={(event) =>
                            updateScheduleRule(rule.id, {
                              category: event.target.value as DhikrCategory,
                            })
                          }
                        >
                          {CATEGORY_OPTIONS.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <FormControl fullWidth>
                        <InputLabel>طريقة التشغيل</InputLabel>

                        <Select
                          value={rule.trigger}
                          label="طريقة التشغيل"
                          onChange={(event) =>
                            updateScheduleRule(rule.id, {
                              trigger: event.target
                                .value as DhikrScheduleRule["trigger"],
                            })
                          }
                        >
                          <MenuItem value="always">دائماً</MenuItem>

                          <MenuItem value="timeRange">وقت محدد</MenuItem>

                          <MenuItem value="afterIqama">بعد الإقامة</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>

                    {rule.trigger === "timeRange" && (
                      <Box
                        sx={{
                          display: "grid",

                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr",
                          },

                          gap: 2,

                          mt: 2,
                        }}
                      >
                        <TextField
                          label="وقت البداية"
                          type="time"
                          value={rule.startTime ?? "12:00"}
                          onChange={(event) =>
                            updateScheduleRule(rule.id, {
                              startTime: event.target.value,
                            })
                          }
                          InputLabelProps={{
                            shrink: true,
                          }}
                        />

                        <TextField
                          label="المدة بالدقائق"
                          type="number"
                          value={rule.durationMinutes}
                          onChange={(event) =>
                            updateScheduleRule(rule.id, {
                              durationMinutes: numericValue(
                                event.target.value,
                                1,
                                1440,
                              ),
                            })
                          }
                          inputProps={{
                            min: 1,
                            max: 1440,
                          }}
                        />
                      </Box>
                    )}

                    {rule.trigger === "afterIqama" && (
                      <Box
                        sx={{
                          display: "grid",

                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr",
                          },

                          gap: 2,

                          mt: 2,
                        }}
                      >
                        <FormControl fullWidth>
                          <InputLabel>الصلاة</InputLabel>

                          <Select
                            value={rule.prayer ?? "Fajr"}
                            label="الصلاة"
                            onChange={(event) =>
                              updateScheduleRule(rule.id, {
                                prayer: event.target.value as PrayerName,
                              })
                            }
                          >
                            {PRAYER_OPTIONS.map((prayer) => (
                              <MenuItem key={prayer.value} value={prayer.value}>
                                {prayer.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <TextField
                          label="مدة العرض بعد الإقامة"
                          type="number"
                          value={rule.afterIqamaDurationMinutes}
                          onChange={(event) =>
                            updateScheduleRule(rule.id, {
                              afterIqamaDurationMinutes: numericValue(
                                event.target.value,
                                1,
                                180,
                              ),
                            })
                          }
                          inputProps={{
                            min: 1,
                            max: 180,
                          }}
                          helperText="بالدقائق"
                        />
                      </Box>
                    )}

                    <Box
                      sx={{
                        display: "flex",

                        alignItems: "center",

                        justifyContent: "space-between",

                        mt: 2,
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Switch
                            checked={rule.enabled}
                            onChange={(event) =>
                              updateScheduleRule(rule.id, {
                                enabled: event.target.checked,
                              })
                            }
                          />
                        }
                        label="تفعيل القاعدة"
                      />

                      <Button
                        color="error"
                        variant="outlined"
                        startIcon={<RemoveIcon />}
                        onClick={() => removeScheduleRule(rule.id)}
                      >
                        حذف
                      </Button>
                    </Box>
                  </Box>
                ))}

                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addScheduleRule}
                >
                  إضافة قاعدة زمنية
                </Button>
              </>
            )}

            <Divider
              sx={{
                my: 3,
                borderColor: "rgba(255,255,255,0.1)",
              }}
            />

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                },

                gap: 2,
              }}
            >
              <TextField
                label="لون النص"
                type="color"
                value={settings.dhikr.textColor}
                onChange={(event) =>
                  updateDhikr({
                    textColor: event.target.value,
                  })
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />

              <TextField
                label="لون خلفية الشريط"
                type="color"
                value={settings.dhikr.backgroundColor}
                onChange={(event) =>
                  updateDhikr({
                    backgroundColor: event.target.value,
                  })
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Box>
          </>
        )}
      </Box>

      {/* ===================================================
          ADHAN / IQAMA
      =================================================== */}

      <Box sx={sectionSx()}>
        <Typography
          sx={{
            fontSize: 24,
            fontWeight: 700,
            mb: 3,
          }}
        >
          الأذان والإقامة
        </Typography>

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },

            gap: 2,
          }}
        >
          <TextField
            label="مدة عرض الأذان"
            type="number"
            value={settings.display.adhanDuration}
            onChange={(event) =>
              updateSettings({
                display: {
                  ...settings.display,

                  adhanDuration: numericValue(event.target.value, 1, 30),
                },
              })
            }
            helperText="بالدقائق"
          />

          <TextField
            label="مدة عرض شاشة الإقامة"
            type="number"
            value={settings.display.iqamaDisplayDuration}
            onChange={(event) =>
              updateSettings({
                display: {
                  ...settings.display,

                  iqamaDisplayDuration: numericValue(event.target.value, 1, 30),
                },
              })
            }
            helperText="بالثواني"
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
          sx={{ mt: 2 }}
        />

        <Divider
          sx={{
            my: 3,
            borderColor: "rgba(255,255,255,0.1)",
          }}
        />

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
          عدد الدقائق من وقت الأذان حتى موعد الإقامة.
        </Typography>

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              md: "repeat(3,1fr)",
            },

            gap: 2,
          }}
        >
          {(
            [
              ["Fajr", "إقامة الفجر"],
              ["Dhuhr", "إقامة الظهر"],
              ["Asr", "إقامة العصر"],
              ["Maghrib", "إقامة المغرب"],
              ["Isha", "إقامة العشاء"],
            ] as Array<[PrayerName, string]>
          ).map(([prayer, label]) => (
            <TextField
              key={prayer}
              label={label}
              type="number"
              value={settings.iqama[prayer]}
              onChange={(event) =>
                updateSettings({
                  iqama: {
                    ...settings.iqama,

                    [prayer]: numericValue(event.target.value, 0, 60),
                  },
                })
              }
              inputProps={{
                min: 0,
                max: 60,
              }}
              helperText="بالدقائق"
            />
          ))}
        </Box>
      </Box>

      {/* ===================================================
          THEME
      =================================================== */}

      <Box sx={sectionSx()}>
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
              sm: "repeat(3,1fr)",
            },

            gap: 2,
          }}
        >
          <TextField
            label="اللون الأساسي"
            type="color"
            value={settings.theme.primary}
            onChange={(event) =>
              updateSettings({
                theme: {
                  ...settings.theme,

                  primary: event.target.value,
                },
              })
            }
          />

          <TextField
            label="لون النص"
            type="color"
            value={settings.theme.text}
            onChange={(event) =>
              updateSettings({
                theme: {
                  ...settings.theme,

                  text: event.target.value,
                },
              })
            }
          />

          <TextField
            label="لون اللوحات"
            value={settings.theme.panel}
            onChange={(event) =>
              updateSettings({
                theme: {
                  ...settings.theme,

                  panel: event.target.value,
                },
              })
            }
            helperText="مثال: rgba(15,23,42,0.42)"
            inputProps={{
              dir: "ltr",
            }}
          />
        </Box>
      </Box>

      {/* ===================================================
          RESET
      =================================================== */}

      <Box
        sx={{
          display: "flex",

          justifyContent: "flex-start",

          pb: 8,
        }}
      >
        <Button
          color="error"
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={resetSettings}
          sx={{
            minHeight: 56,
            px: 3,
          }}
        >
          إعادة الإعدادات الافتراضية
        </Button>
      </Box>
    </Box>
  );
}
