
import { useState } from "react";
import { View, Text, Pressable, StyleSheet, TextInput, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { colors, iconSizes, interaction, radius, spacing, typography, shadows, layout, borders } from "../tokens";
import Icon, { resolveIconName, isEmoji } from "./Icon";
import { resolverImagen } from "../lib/imagenes";
import { go } from "../lib/nav";
import { focoVisible, etiqueta, MIN_TARGET } from "../lib/a11y";

// Kit de UI: un componente por primitiva del wireframe (prototipo/code.js).
// Las pantallas reales (Fases 1-4) se componen SOLO con estos elementos.

// Contenedor pulsable accesible: rol, etiqueta combinada, estado y foco visible
// (4.1.2 Nombre, función, valor · 2.4.7 Foco visible · 2.5.3 Etiqueta en el nombre).
function Tappable({ onPress, label, role = "button", state, hint, disabled = false, children }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={state || { disabled: disabled || !onPress }}
      style={(s) => [styles.touchTarget, s.pressed && styles.pressed, disabled && styles.disabled, focoVisible(s)]}
    >
      {children}
    </Pressable>
  );
}

export function Greet({ title, sub }) {
  return (
    <View style={styles.greetBox}>
      <Text style={styles.greetTitle} accessibilityRole="header">{title}</Text>
      {sub ? <Text style={styles.greetSub}>{sub}</Text> : null}
    </View>
  );
}

// Cabecera cálida de bienvenida: avatar + iconos + saludo (a sangre completa).
export function Header({ iniciales = "R", title, sub, subIcon, alertas, showTop = true }) {
  return (
    <View style={styles.header}>
      {showTop ? (
        <View style={styles.headerTop}>
          <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Text style={styles.avatarText}>{iniciales}</Text>
          </View>
          <View style={styles.headerIcons}>
            <Pressable
              onPress={() => go("PRE-03")}
              accessibilityRole="button"
              accessibilityLabel={
                alertas > 0
                  ? `Alertas de vencimiento: ${alertas} ${alertas === 1 ? "insumo requiere" : "insumos requieren"} atención`
                  : "Alertas de vencimiento"
              }
              accessibilityState={{ disabled: false }}
              style={(s) => [styles.headerBtn, s.pressed && styles.pressed, focoVisible(s)]}
            >
              <Icon name="notifications-outline" size={iconSizes.md} color={colors.primaryDark} />
              {alertas > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{alertas}</Text>
                </View>
              ) : null}
            </Pressable>
            <HelpButton />
          </View>
        </View>
      ) : null}
      <Text style={styles.headerTitle} accessibilityRole="header">{title}</Text>
      {sub ? (
        <View style={styles.headerSubRow}>
          {subIcon ? <Icon name={subIcon} size={iconSizes.sm} color={colors.primaryDark} style={styles.headerSubIcon} /> : null}
          <Text style={styles.headerSub}>{sub}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function HelpButton() {
  return (
    <Pressable
      onPress={() => go("AYU-01")}
      accessibilityRole="button"
      accessibilityLabel="Ayuda"
      accessibilityHint="Abre preguntas frecuentes sobre escaneo, planificación y descuento de insumos"
      accessibilityState={{ disabled: false }}
      style={(s) => [styles.headerBtn, s.pressed && styles.pressed, focoVisible(s)]}
    >
      <Icon name="help-circle-outline" size={iconSizes.md} color={colors.primaryDark} />
    </Pressable>
  );
}

export function SectionTitle({ title, action, onPress }) {
  return (
    <View style={styles.secRow}>
      <Text style={styles.secTitle} accessibilityRole="header">{title}</Text>
      {action ? (
        <Pressable
          onPress={onPress}
          disabled={!onPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={etiqueta(action, title)}
          accessibilityState={{ disabled: !onPress }}
          style={(s) => [styles.secActionBtn, s.pressed && styles.pressed, !onPress && styles.disabled, focoVisible(s)]}
        >
          <Text style={styles.secAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function TextLine({ text, color, bold, size = "body" }) {
  const lineHeight = size === "title"
    ? typography.lineHeights.title
    : size === "section"
      ? typography.lineHeights.relaxed
      : typography.lineHeights.normal;
  return (
    <Text style={[styles.textLine, { fontSize: typography.sizes[size], lineHeight }, color ? { color } : null, bold && styles.textBold]}>
      {text}
    </Text>
  );
}

export function Card({ thumb, title, sub, subColor, right, onPress }) {
  const body = (
    <View style={styles.card}>
      {thumb ? <Image source={resolverImagen(thumb)} style={styles.cardThumb} contentFit="cover" accessible={false} /> : null}
      <View style={styles.cardMain}>
        <Text style={styles.cardTitle}>{title}</Text>
        {sub ? <Text style={[styles.cardSub, subColor ? { color: subColor } : null]}>{sub}</Text> : null}
      </View>
      {right ? <Text style={styles.cardRight}>{right}</Text> : null}
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiqueta(title, sub, right)}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Row({ label, value, valueColor, icon, onPress }) {
  const iconName = resolveIconName(icon);
  const isInitial = typeof icon === "string" && /^[A-Za-z0-9]$/.test(icon);
  const symValue = typeof value === "string" && value.length <= 2 &&
    (isEmoji(value) || value === "✓" || value === "!" || value === "★");
  let iconColor = colors.muted;
  if (iconName === "checkmark") iconColor = colors.green;
  else if (iconName === "alert-circle-outline") iconColor = colors.amber;
  const valorTexto = symValue ? (value === "!" ? "requiere atención" : value === "★" ? "favorito" : "correcto") : value;
  const etiquetaFila = etiqueta(label, valorTexto);
  const body = (
    <View
      style={styles.row}
      accessible={!onPress}
      accessibilityLabel={!onPress ? etiquetaFila : undefined}
    >
      <View style={styles.rowIcon}>
        {iconName ? (
          <Icon name={iconName} size={iconSizes.sm} color={iconColor} />
        ) : isInitial ? (
          <Text style={styles.rowIconText}>{icon}</Text>
        ) : (
          <Icon name="ellipse" size={iconSizes.xs} color={colors.muted} />
        )}
      </View>
      <Text style={styles.rowLabel}>
        {label}
      </Text>
      {value ? (
        symValue ? (
          <Icon
            name={value === "!" ? "alert-circle-outline" : value === "★" ? "star" : "checkmark"}
            size={iconSizes.sm}
            color={value === "!" ? colors.amber : colors.green}
          />
        ) : (
          <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>
            {value}
          </Text>
        )
      ) : null}
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiquetaFila}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Chips({
  items = [],
  active,
  ok,
  onPressItem,
  hintItem,
  disabled = false,
  accessibilityRole = "button",
  groupRole,
  groupLabel,
  minTarget = false,
}) {
  return (
    <View style={styles.chipsRow} accessibilityRole={groupRole} accessibilityLabel={groupLabel}>
      {items.map((it, i) => {
        const label = typeof it === "object" && it !== null ? it.label : it;
        const tone = typeof it === "object" && it !== null ? it.tone : null;
        const toneStyle =
          tone === "green" ? styles.chipGreen
          : tone === "amber" ? styles.chipAmber
          : tone === "red" ? styles.chipRed
          : null;
        const toneText =
          tone === "green" ? styles.chipTextGreen
          : tone === "amber" ? styles.chipTextAmber
          : tone === "red" ? styles.chipTextRed
          : null;
        const isActive = !ok && !tone && label === active;
        const chip = (
          <View style={[styles.chip, ok && styles.chipOk, toneStyle, isActive && styles.chipActive]}>
            <Text style={[styles.chipText, ok && styles.chipTextOk, toneText, isActive && styles.chipTextActive]}>
              {label}
            </Text>
          </View>
        );
        return onPressItem ? (
          <Pressable
            key={i}
            onPress={() => onPressItem(label)}
            disabled={disabled}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            accessibilityRole={accessibilityRole}
            accessibilityLabel={label}
            accessibilityHint={hintItem}
            accessibilityState={
              accessibilityRole === "radio"
                ? { checked: !!isActive, disabled: !!disabled }
                : { selected: !!isActive, disabled: !!disabled }
            }
            style={(s) => [styles.chipTarget, s.pressed && styles.pressed, disabled && styles.disabled, focoVisible(s)]}
          >
            {chip}
          </Pressable>
        ) : (
          <View key={i} style={minTarget ? styles.chipTarget : null}>{chip}</View>
        );
      })}
    </View>
  );
}

export function SegmentedControl({
  items = [],
  active,
  onPressItem,
  disabled = false,
  accessibilityRole = "radio",
  groupRole = "radiogroup",
  groupLabel,
  hintItem,
}) {
  return (
    <View style={styles.segmented} accessibilityRole={groupRole} accessibilityLabel={groupLabel}>
      {items.map((item, index) => {
        const label = typeof item === "object" && item !== null ? item.label : item;
        const isActive = label === active;
        const itemDisabled = disabled || !onPressItem;
        return (
          <Pressable
            key={index}
            onPress={() => onPressItem?.(label)}
            disabled={itemDisabled}
            hitSlop={{ top: 2, bottom: 2 }}
            accessibilityRole={accessibilityRole}
            accessibilityLabel={label}
            accessibilityHint={hintItem}
            accessibilityState={
              accessibilityRole === "radio"
                ? { checked: !!isActive, disabled: !!itemDisabled }
                : { selected: !!isActive, disabled: !!itemDisabled }
            }
            style={(state) => [
              styles.segmentOption,
              state.pressed && styles.pressed,
              itemDisabled && styles.disabled,
              focoVisible(state),
            ]}
          >
            <View style={[styles.segmentSurface, isActive && styles.segmentSurfaceActive]}>
              <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// Acción rápida con icono (reemplaza los "enlaces sueltos" del wireframe).
export function QuickAction({ icon, label, sub, onPress, variant }) {
  const prim = variant === "primary";
  const body = (
    <View style={[styles.qa, prim && styles.qaPrim]}>
      <View style={[styles.qaIcon, prim && styles.qaIconPrim]}>
        <Icon name={icon} size={iconSizes.sm} color={prim ? colors.white : colors.primary} />
      </View>
      <View style={styles.qaMain}>
        <Text style={[styles.qaLabel, prim && styles.qaLabelPrim]}>{label}</Text>
        {sub ? <Text style={[styles.qaSub, prim && styles.qaLabelPrim]}>{sub}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={iconSizes.sm} color={prim ? colors.white : colors.muted} />
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiqueta(label, sub)}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Note({ text, onPress, alerta }) {
  const body = (
    <View
      style={styles.note}
      accessibilityRole={alerta && !onPress ? "alert" : undefined}
      accessibilityLiveRegion={alerta ? "assertive" : undefined}
    >
      <Icon name="warning-outline" size={iconSizes.sm} color={colors.amber} style={styles.noteIcon} />
      <Text style={styles.noteText}>{text}</Text>
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={text}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Banner({ title, sub, tone }) {
  const palette =
    tone === "GREEN"
      ? { bg: colors.greenBg, fg: colors.green }
      : tone === "PRIMARY"
        ? { bg: colors.primaryLight, fg: colors.primary }
        : { bg: colors.redBg, fg: colors.red };
  return (
    <View
      style={[styles.banner, { backgroundColor: palette.bg }]}
      accessible
      accessibilityRole={tone === "GREEN" || tone === "PRIMARY" ? undefined : "alert"}
      accessibilityLiveRegion={tone === "GREEN" || tone === "PRIMARY" ? "polite" : "assertive"}
      accessibilityLabel={etiqueta(title, sub)}
    >
      <Text style={[styles.bannerTitle, { color: palette.fg }]}>{title}</Text>
      {sub ? <Text style={[styles.bannerSub, { color: palette.fg }]}>{sub}</Text> : null}
    </View>
  );
}

export function Stat({ value, label, delta, eyebrow }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={etiqueta(eyebrow, label, value, delta)}>
      {eyebrow ? <Text style={styles.statEyebrow}>{eyebrow}</Text> : null}
      <View style={styles.statTop}>
        <Text style={styles.statValue}>{value}</Text>
        {delta ? <Text style={styles.statDelta}>{delta}</Text> : null}
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function BalanceCard({ label, pct, text, link, onPress }) {
  const body = (
    <View style={styles.balance}>
      <View style={styles.balanceTop}>
        <Text style={styles.balanceLabel}>{label}</Text>
        <Text style={styles.balancePct}>{pct}</Text>
      </View>
      <Text style={styles.balanceText}>{text}</Text>
      {link ? <Text style={styles.balanceLink}>{link}</Text> : null}
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiqueta(label, pct, text, link)}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function RadioOption({ title, sub, selected, onPress }) {
  const body = (
    <View style={[styles.radio, selected && styles.radioOn]}>
      <View style={[styles.radioDot, selected && styles.radioDotOn]}>
        {selected ? <View style={styles.radioDotInner} /> : null}
      </View>
      <View style={styles.radioMain}>
        <Text style={styles.radioTitle}>{title}</Text>
        {sub ? <Text style={styles.radioSub}>{sub}</Text> : null}
      </View>
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiqueta(title, sub)} role="radio" state={{ checked: !!selected }}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  accessibilityLabel,
  editable = true,
  error,
}) {
  const [focused, setFocused] = useState(false);
  // 3.3.2 Etiquetas o instrucciones: `label` visible sobre el campo (el placeholder
  // no sustituye a la etiqueta). 1.3.5 Identificar el propósito: autoComplete/textContentType.
  const nombre = accessibilityLabel || label || placeholder;
  if (onChangeText) {
    return (
      <View>
        {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
        <View style={[
          styles.input,
          focused && editable && styles.inputFocused,
          error && styles.inputError,
          !editable && styles.disabled,
        ]}>
          <TextInput
            style={[styles.inputLive, !editable && styles.inputDisabled]}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            autoComplete={autoComplete}
            textContentType={textContentType}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            editable={editable}
            accessibilityLabel={nombre}
            accessibilityState={{ disabled: !editable }}
          />
        </View>
        {error ? <Text style={styles.inputErrorText} accessibilityRole="alert" accessibilityLiveRegion="polite">{error}</Text> : null}
      </View>
    );
  }
  return (
    <View style={styles.input} accessible accessibilityLabel={nombre}>
      <Text style={styles.inputText}>{placeholder}</Text>
    </View>
  );
}

export function EmptyState({ title, sub }) {
  return (
    <View style={styles.empty} accessible accessibilityLabel={etiqueta(title, sub)}>
      <Icon name="leaf-outline" size={iconSizes.xl} color={colors.muted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {sub ? <Text style={styles.emptySub}>{sub}</Text> : null}
    </View>
  );
}

export function Loading({ text }) {
  return (
    <View
      style={styles.loading}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={text || "Cargando"}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
    >
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>{text || "Cargando…"}</Text>
    </View>
  );
}

export function ErrorState({ text, onRetry }) {
  const body = (
    <View
      style={styles.errorBox}
      accessibilityRole={onRetry ? undefined : "alert"}
      accessibilityLiveRegion="assertive"
    >
      <Icon name="cloud-offline-outline" size={iconSizes.lg} color={colors.red} />
      <Text style={styles.errorText}>{text || "Algo salió mal cargando los datos."}</Text>
      {onRetry ? <Text style={styles.errorRetry}>Tocar para reintentar</Text> : null}
    </View>
  );
  return onRetry ? (
    <Tappable onPress={onRetry} label={etiqueta(text || "Algo salió mal cargando los datos.", "Tocar para reintentar")}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Progress({ label, right, pct }) {
  return (
    <View
      style={styles.prog}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={etiqueta(label, right)}
      accessibilityValue={{ min: 0, max: 100, now: Math.round((pct || 0) * 100) }}
    >
      <View style={styles.progTop}>
        <Text style={styles.progLabel}>{label}</Text>
        {right ? <Text style={styles.progRight}>{right}</Text> : null}
      </View>
      <View style={styles.progTrack}>
        <View style={[styles.progFill, { width: `${Math.round((pct || 0) * 100)}%` }]} />
      </View>
    </View>
  );
}

export function LinkText({ label, align, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={6}
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      style={(s) => [styles.linkBtn, s.pressed && styles.pressed, !onPress && styles.disabled, focoVisible(s)]}
    >
      <Text style={[styles.link, { textAlign: String(align || "left").toLowerCase() }]}>{label}</Text>
    </Pressable>
  );
}

function PhotoPlaceholder({ height, imagen }) {
  const [error, setError] = useState(false);
  const fuente = resolverImagen(imagen);
  if (fuente && !error) {
    return (
      <Image
        source={fuente}
        style={[styles.photoImg, { height }]}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        accessible={false}
        onError={() => setError(true)}
      />
    );
  }
  return (
    <View style={[styles.photoPh, { height }]}>
      <Icon name="restaurant-outline" size={iconSizes.hero} color={colors.primary} />
      <Text style={styles.photoPhText} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">Foto de la receta</Text>
    </View>
  );
}

export function PhotoCard({ imagen, title, sub, price, time, status, statusTone, cta, onPress }) {
  const warn = statusTone === "amber";
  const body = (
    <View style={styles.photoCard}>
      <PhotoPlaceholder height={150} imagen={imagen} />
      <View style={styles.photoBody}>
        <View style={styles.photoTop}>
          <Text style={styles.photoTitle}>
            {title}
          </Text>
          {price ? <Text style={styles.photoPrice}>{price}</Text> : null}
        </View>
        {sub ? <Text style={styles.photoSub}>{sub}</Text> : null}
        <View style={styles.photoBottom}>
          {status ? (
            <View style={[styles.pillOk, warn && styles.pillWarn]}>
              <Icon
                name={warn ? "alert-circle-outline" : "checkmark"}
                size={iconSizes.xs}
                color={warn ? colors.amber : colors.green}
              />
              <Text style={[styles.pillOkText, warn && styles.pillWarnText]}>{status}</Text>
            </View>
          ) : (
            <View />
          )}
          {cta ? <Text style={styles.photoCta}>{cta}</Text> : null}
        </View>
        {time ? (
          <View style={styles.metaRow}>
            <Icon name="time-outline" size={iconSizes.xs} color={colors.muted} />
            <Text style={styles.photoTime}>{time}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
  return onPress ? (
    <Tappable onPress={onPress} label={etiqueta(title, sub, price, status, cta, time)}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Hero({ imagen, title, price, time, meta, metaIcon }) {
  return (
    <View
      style={styles.hero}
      accessible
      accessibilityLabel={etiqueta(title, time, meta, price ? `${price} por porción` : null)}
    >
      <View style={styles.heroImage}>
        <PhotoPlaceholder height={layout.recipeHeroPhotoHeight} imagen={imagen} />
        {title ? (
          <View style={styles.heroScrim}>
            <Text style={styles.heroTitle}>{title}</Text>
          </View>
        ) : null}
      </View>
      {time || price || meta ? (
        <View style={styles.heroMeta}>
          {time ? (
            <View style={styles.pill}>
              <Icon name="time-outline" size={iconSizes.xs} color={colors.text} />
              <Text style={styles.pillTimeText}>{time}</Text>
            </View>
          ) : null}
          {price ? (
            <View style={styles.pill}>
              <Text style={styles.pillPriceText}>{price} /poc.</Text>
            </View>
          ) : null}
          {meta ? (
            <View style={styles.heroDetails}>
              <Icon name={metaIcon || "restaurant-outline"} size={iconSizes.xs} color={colors.muted} />
              <Text style={styles.heroDetailsText}>{meta}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function Heart({ activo, onPress, style }) {
  const body = (
    <View style={styles.heart}>
      <Icon name={activo ? "heart" : "heart-outline"} size={iconSizes.md} color={activo ? colors.red : colors.muted} />
    </View>
  );
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={activo ? "Quitar de favoritas" : "Agregar a favoritas"}
      accessibilityState={{ selected: !!activo }}
      style={(s) => [style, s.pressed && styles.pressed, focoVisible(s)]}
    >
      {body}
    </Pressable>
  );
}

export function CheckCircle({ title }) {
  return (
    <View style={styles.checkBox} accessible accessibilityLabel={title} accessibilityLiveRegion="polite">
      <View style={styles.checkCircle}>
        <Icon name="checkmark" size={iconSizes.lg} color={colors.white} />
      </View>
      <Text style={styles.checkTitle}>{title}</Text>
    </View>
  );
}

export function EditStepper({ label, qty, onChange }) {
  // 2.5.8 / 2.5.5: botones de 44x44; 4.1.2: cada botón nombra qué ajusta;
  // 4.1.3: el valor se anuncia al cambiar (región viva educada).
  const botones = [
    { delta: -1, simbolo: "−", accion: "Disminuir" },
    { delta: 1, simbolo: "+", accion: "Aumentar" },
  ];
  return (
    <View
      style={styles.stepper}
      accessible={!onChange}
      accessibilityLabel={!onChange ? etiqueta(label, qty) : undefined}
    >
      <Text
        style={styles.stepperLabel}
        accessibilityElementsHidden={!!onChange}
        importantForAccessibility={onChange ? "no" : "auto"}
      >
        {label}
      </Text>
      <View style={styles.stepperRight}>
        <Text style={styles.stepperQty} accessibilityLabel={`${label}: ${qty}`} accessibilityLiveRegion="polite">
          {qty}
        </Text>
        {onChange ? (
          <View style={styles.stepperBtnsRow}>
            {botones.map((b) => (
              <Pressable
                key={b.delta}
                onPress={() => onChange(b.delta)}
                accessibilityRole="button"
                accessibilityLabel={`${b.accion} ${label}`}
                accessibilityState={{ disabled: false }}
                style={(st) => [styles.stepperBtn, st.pressed && styles.pressed, focoVisible(st)]}
              >
                <Text style={styles.stepperBtns} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  {b.simbolo}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.stepperBtns} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            −   +
          </Text>
        )}
      </View>
    </View>
  );
}

export function CameraView({ modo = "Boleta", hint, onPress, disabled = false }) {
  // El modo (Boleta / Lista) se elige en la pantalla que usa el componente
  // (ver DES-04), así evitamos duplicar los chips dentro del visor.
  const body = (
    <View
      style={styles.camera}
      accessible
      accessibilityLabel={etiqueta(`Vista de cámara, modo ${modo}`, hint)}
    >
      <View style={styles.cameraGuide} />
      <Text style={styles.cameraHint}>
        {hint || "Encuadra la boleta completa con buena luz"}
      </Text>
      <View style={styles.shutterOuter}>
        <View style={styles.shutterInner} />
      </View>
    </View>
  );
  return onPress ? (
    <Tappable
      onPress={onPress}
      label="Tomar foto"
      hint={disabled ? "Disponible cuando termine el procesamiento de la foto." : undefined}
      disabled={disabled}
    >
      {body}
    </Tappable>
  ) : (
    body
  );
}

export function Logo({ tagline }) {
  return (
    <View style={styles.logoBox} accessible accessibilityRole="header" accessibilityLabel={etiqueta("Haymax", tagline)}>
      <View style={styles.logoMark}>
        <Icon name="restaurant-outline" size={iconSizes.hero} color={colors.primary} />
      </View>
      <Text style={styles.logoName}>Haymax</Text>
      {tagline ? <Text style={styles.logoTag}>{tagline}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: interaction.pressedOpacity },
  disabled: { opacity: interaction.disabledOpacity },
  greetBox: { marginBottom: spacing.sm },
  greetTitle: { fontSize: typography.sizes.title, fontWeight: typography.weights.bold, color: colors.text },
  greetSub: { fontSize: typography.sizes.body, color: colors.sub, marginTop: spacing.xxs },

  header: {
    backgroundColor: colors.primaryLight,
    marginHorizontal: -spacing.md,
    marginTop: -spacing.md,
    paddingHorizontal: spacing.headerHorizontal,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
    marginBottom: spacing.xs,
  },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.badge },
  avatar: { width: layout.avatarHeader, height: layout.avatarHeader, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: typography.sizes.label, fontWeight: typography.weights.bold, color: colors.white },
  headerIcons: { flexDirection: "row", gap: spacing.field },
  headerBtn: { minWidth: MIN_TARGET, minHeight: MIN_TARGET, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: spacing.xxs, right: 0, minWidth: layout.badgeMinSize, height: layout.badgeMinSize, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xs },
  badgeText: { fontSize: typography.sizes.caption, fontWeight: typography.weights.bold, color: colors.white },
  headerTitle: { fontSize: typography.sizes.header, fontWeight: typography.weights.bold, color: colors.text, lineHeight: typography.lineHeights.header },
  headerSubRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.xs },
  headerSubIcon: { marginRight: spacing.headerIconGap },
  headerSub: { fontSize: typography.sizes.headerSub, color: colors.sub },

  secRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.sm, marginBottom: spacing.xs },
  secTitle: { fontSize: typography.sizes.section, fontWeight: typography.weights.semibold, color: colors.text, flex: 1 },
  secActionBtn: { minHeight: MIN_TARGET, justifyContent: "center" },
  secAction: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.primary },

  textLine: { fontSize: typography.sizes.body, color: colors.sub, lineHeight: typography.lineHeights.normal, marginBottom: spacing.sm },
  textBold: { fontWeight: typography.weights.bold, color: colors.text },

  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    ...shadows.card,
  },
  cardMain: { flex: 1 },
  cardThumb: { width: layout.cardThumb, height: layout.cardThumb, borderRadius: radius.sm, backgroundColor: colors.primaryLight },
  cardTitle: { fontSize: typography.sizes.label, fontWeight: typography.weights.semibold, color: colors.text },
  cardSub: { fontSize: typography.sizes.small, color: colors.sub, marginTop: spacing.xs },
  cardRight: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.primary },

  row: {
    minHeight: layout.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowIcon: { width: layout.iconContainerSm, height: layout.iconContainerSm, borderRadius: radius.sm, backgroundColor: colors.greyBg, alignItems: "center", justifyContent: "center" },
  rowIconText: { fontSize: typography.sizes.small, color: colors.muted },
  rowLabel: { flex: 1, fontSize: typography.sizes.body, color: colors.text },
  rowValue: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.green, maxWidth: layout.valueMaxWidth, textAlign: "right" },

  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.xs },
  chip: { minHeight: layout.chipMinHeight, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, alignItems: "center", justifyContent: "center", backgroundColor: colors.white, borderWidth: borders.thin, borderColor: colors.border },
  touchTarget: { minHeight: MIN_TARGET, minWidth: MIN_TARGET },
  chipTarget: { minHeight: MIN_TARGET, minWidth: MIN_TARGET, justifyContent: "center", alignItems: "center" },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipOk: { backgroundColor: colors.greenBg, borderColor: colors.greenBg },
  chipText: { fontSize: typography.sizes.label, fontWeight: typography.weights.medium, color: colors.text },
  chipTextActive: { color: colors.white, fontWeight: typography.weights.semibold },
  chipTextOk: { color: colors.green },
  chipGreen: { backgroundColor: colors.greenBg, borderColor: colors.greenBg },
  chipAmber: { backgroundColor: colors.amberBg, borderColor: colors.amberBg },
  chipRed: { backgroundColor: colors.redBg, borderColor: colors.redBg },
  chipTextGreen: { color: colors.green, fontWeight: typography.weights.semibold },
  chipTextAmber: { color: colors.amber, fontWeight: typography.weights.semibold },
  chipTextRed: { color: colors.red, fontWeight: typography.weights.semibold },
  segmented: { alignSelf: "stretch", width: "100%", flexDirection: "row", alignItems: "stretch", gap: spacing.xxs, padding: spacing.xs, marginBottom: spacing.xs, backgroundColor: colors.primaryLight, borderRadius: radius.segmented },
  segmentOption: { flex: 1, minWidth: MIN_TARGET, minHeight: layout.controlMinSize, justifyContent: "center", alignItems: "stretch", borderRadius: radius.md },
  segmentSurface: { flex: 1, minHeight: layout.controlMinSize, paddingHorizontal: spacing.sm, justifyContent: "center", alignItems: "center", borderRadius: radius.md },
  segmentSurfaceActive: { backgroundColor: colors.white, ...shadows.segmented },
  segmentText: { fontSize: typography.sizes.label, fontWeight: typography.weights.medium, color: colors.sub, textAlign: "center" },
  segmentTextActive: { color: colors.primaryDark, fontWeight: typography.weights.semibold },

  qa: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm, ...shadows.card },
  qaPrim: { backgroundColor: colors.primary },
  qaIcon: { width: layout.iconContainerSm, height: layout.iconContainerSm, borderRadius: radius.pill, backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center" },
  qaIconPrim: { backgroundColor: colors.primaryDark },
  qaMain: { flex: 1 },
  qaLabel: { fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.text },
  qaLabelPrim: { color: colors.white },
  qaSub: { fontSize: typography.sizes.small, color: colors.sub, marginTop: spacing.xxs },

  note: { backgroundColor: colors.amberBg, borderRadius: radius.lg, padding: spacing.md, flexDirection: "row", gap: spacing.xs, alignItems: "flex-start" },
  noteIcon: { marginTop: spacing.micro },
  noteText: { fontSize: typography.sizes.caption, color: colors.amber, lineHeight: typography.lineHeights.tight, flex: 1 },

  banner: { borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.xs },
  bannerTitle: { fontSize: typography.sizes.body, fontWeight: typography.weights.semibold },
  bannerSub: { fontSize: typography.sizes.small, marginTop: spacing.xs },

  stat: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, ...shadows.card },
  statEyebrow: { fontSize: typography.sizes.caption, fontWeight: typography.weights.semibold, color: colors.muted, textTransform: "uppercase", marginBottom: spacing.xs },
  statTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: spacing.sm },
  statValue: { flexShrink: 1, fontSize: typography.sizes.hero, fontWeight: typography.weights.bold, color: colors.primary },
  statLabel: { fontSize: typography.sizes.small, color: colors.sub, marginTop: spacing.headerIconGap },
  statDelta: { flexShrink: 1, paddingTop: spacing.xs, fontSize: typography.sizes.body, fontWeight: typography.weights.bold, color: colors.green },

  balance: { backgroundColor: colors.greenBg, borderRadius: radius.lg, padding: spacing.md },
  balanceTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: spacing.xs },
  balanceLabel: { flexShrink: 1, fontSize: typography.sizes.caption, fontWeight: typography.weights.semibold, color: colors.green, letterSpacing: typography.tracking.subtle },
  balancePct: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.bold, color: colors.green },
  balanceText: { fontSize: typography.sizes.small, color: colors.text, marginTop: spacing.sm, lineHeight: typography.lineHeights.normal },
  balanceLink: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.green, marginTop: spacing.sm },

  radio: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: borders.thin, borderColor: colors.borderStrong, padding: spacing.md, flexDirection: "row", gap: spacing.sm, marginBottom: spacing.xs },
  radioOn: { borderColor: colors.primary, borderWidth: borders.medium },
  radioDot: { width: layout.radioDot, height: layout.radioDot, borderRadius: radius.pill, borderWidth: borders.medium, borderColor: colors.muted, marginTop: spacing.xxs, alignItems: "center", justifyContent: "center" },
  radioDotOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  radioDotInner: { width: layout.radioDotInner, height: layout.radioDotInner, borderRadius: radius.pill, backgroundColor: colors.white },
  radioMain: { flex: 1 },
  radioTitle: { fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.text },
  radioSub: { fontSize: typography.sizes.small, color: colors.sub, marginTop: spacing.xs },

  inputLabel: { fontSize: typography.sizes.label, fontWeight: typography.weights.semibold, color: colors.text, marginBottom: spacing.headerIconGap },
  input: { minHeight: layout.fieldMinHeight, borderRadius: radius.md, backgroundColor: colors.field, borderWidth: borders.thin, borderColor: colors.borderStrong, justifyContent: "center", paddingHorizontal: spacing.md },
  inputFocused: { borderColor: colors.primary, borderWidth: borders.medium },
  inputError: { borderColor: colors.red, borderWidth: borders.medium },
  inputErrorText: { fontSize: typography.sizes.caption, color: colors.red, marginTop: spacing.xs },
  inputText: { fontSize: typography.sizes.body, color: colors.muted },
  inputLive: { fontSize: typography.sizes.body, color: colors.text, paddingVertical: spacing.none },
  inputDisabled: { color: colors.muted },

  empty: { minHeight: layout.emptyStateMinHeight, borderRadius: radius.lg, borderWidth: borders.thin, borderColor: colors.borderStrong, backgroundColor: colors.field, alignItems: "center", justifyContent: "center", padding: spacing.md, gap: spacing.sm },
  emptyTitle: { fontSize: typography.sizes.body, color: colors.sub, textAlign: "center" },
  emptySub: { fontSize: typography.sizes.small, color: colors.muted, textAlign: "center", marginTop: spacing.headerIconGap },

  loading: { alignItems: "center", justifyContent: "center", paddingVertical: spacing.xxl, gap: spacing.sm },
  loadingText: { fontSize: typography.sizes.body, color: colors.sub },

  errorBox: { backgroundColor: colors.redBg, borderRadius: radius.lg, padding: spacing.md, alignItems: "center", gap: spacing.sm },
  errorText: { fontSize: typography.sizes.body, color: colors.red, textAlign: "center" },
  errorRetry: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.red, textDecorationLine: "underline" },

  prog: { marginBottom: spacing.xs },
  progTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: spacing.xs },
  progLabel: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.text },
  progRight: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.green, textAlign: "right" },
  progTrack: { height: layout.progressTrackHeight, borderRadius: radius.pill, backgroundColor: colors.track, marginTop: spacing.sm, overflow: "hidden" },
  progFill: { height: layout.progressTrackHeight, borderRadius: radius.pill, backgroundColor: colors.green },

  linkBtn: { minHeight: MIN_TARGET, justifyContent: "center" },
  link: { fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.primary, paddingVertical: spacing.xs, marginBottom: spacing.xs },

  photoCard: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: "hidden", ...shadows.card },
  photoPh: { backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center", gap: spacing.headerIconGap },
  photoImg: { width: "100%", backgroundColor: colors.primaryLight },
  photoPhText: { fontSize: typography.sizes.small, color: colors.primary },
  photoBody: { padding: spacing.md, gap: spacing.headerIconGap },
  photoTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: spacing.sm },
  photoTitle: { flex: 1, minWidth: 0, fontSize: typography.sizes.subtitle, fontWeight: typography.weights.bold, color: colors.text },
  photoPrice: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.primary },
  photoSub: { fontSize: typography.sizes.small, color: colors.sub },
  photoBottom: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: spacing.xs },
  photoCta: { flexShrink: 1, fontSize: typography.sizes.body, fontWeight: typography.weights.semibold, color: colors.primary },
  photoTime: { flexShrink: 1, fontSize: typography.sizes.caption, color: colors.muted },
  metaRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pillOk: { backgroundColor: colors.greenBg, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, minHeight: layout.pillMinHeight, justifyContent: "center", flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.xs },
  pillOkText: { fontSize: typography.sizes.caption, color: colors.green, fontWeight: typography.weights.semibold },
  pillWarn: { backgroundColor: colors.amberBg },
  pillWarnText: { color: colors.amber },

  hero: { borderRadius: radius.lg, overflow: "hidden", marginBottom: spacing.xs, backgroundColor: colors.white },
  heroImage: { position: "relative" },
  heart: { width: MIN_TARGET, height: MIN_TARGET, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", ...shadows.card },
  heroMeta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  heroDetails: { minHeight: layout.pillMinHeight, flexDirection: "row", alignItems: "center", gap: spacing.xs },
  heroDetailsText: { fontSize: typography.sizes.body, color: colors.sub },
  pill: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, minHeight: layout.pillMinHeight, justifyContent: "center", backgroundColor: colors.field, flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pillTimeText: { fontSize: typography.sizes.caption, color: colors.text },
  pillPriceText: { fontSize: typography.sizes.small, fontWeight: typography.weights.semibold, color: colors.primary },
  heroScrim: { position: "absolute", left: 0, right: 0, bottom: 0, padding: spacing.md, backgroundColor: colors.backdrop },
  heroTitle: { fontSize: typography.sizes.title, fontWeight: typography.weights.bold, color: colors.white },

  checkBox: { alignItems: "center", gap: spacing.sm, marginBottom: spacing.xs },
  checkCircle: { width: layout.statusMark, height: layout.statusMark, borderRadius: radius.pill, backgroundColor: colors.green, alignItems: "center", justifyContent: "center" },
  checkTitle: { fontSize: typography.sizes.subtitle, fontWeight: typography.weights.bold, color: colors.text, textAlign: "center" },

  stepper: { minHeight: MIN_TARGET, borderRadius: radius.md, borderWidth: borders.thin, borderColor: colors.borderStrong, backgroundColor: colors.white, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.sm },
  stepperLabel: { fontSize: typography.sizes.body, color: colors.text },
  stepperRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  stepperQty: { fontSize: typography.sizes.label, fontWeight: typography.weights.bold, color: colors.primary },
  stepperBtns: { fontSize: typography.sizes.label, fontWeight: typography.weights.bold, color: colors.primary },
  stepperBtnsRow: { flexDirection: "row" },
  stepperBtn: { minWidth: MIN_TARGET, minHeight: MIN_TARGET, alignItems: "center", justifyContent: "center" },

  camera: { height: layout.cameraFrameHeight, borderRadius: radius.lg, backgroundColor: colors.dark, padding: spacing.md, gap: spacing.md },
  cameraGuide: { flex: 1, borderRadius: radius.md, borderWidth: borders.medium, borderStyle: "dashed", borderColor: colors.white },
  cameraHint: { fontSize: typography.sizes.small, color: colors.white, textAlign: "center" },
  shutterOuter: { width: layout.cameraShutter, height: layout.cameraShutter, borderRadius: radius.pill, borderWidth: borders.medium, borderColor: colors.white, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  shutterInner: { width: layout.cameraShutterInner, height: layout.cameraShutterInner, borderRadius: radius.pill, backgroundColor: colors.white },

  logoBox: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.lg },
  logoMark: { width: layout.logoMark, height: layout.logoMark, borderRadius: radius.pill, backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center", marginBottom: spacing.xs },
  logoName: { fontSize: typography.sizes.hero, fontWeight: typography.weights.bold, color: colors.primary },
  logoTag: { fontSize: typography.sizes.body, color: colors.sub, textAlign: "center", paddingHorizontal: spacing.lg },

  fab: { position: "absolute", right: spacing.md, bottom: spacing.md, width: layout.fab, height: layout.fab, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", ...shadows.fab },
});
