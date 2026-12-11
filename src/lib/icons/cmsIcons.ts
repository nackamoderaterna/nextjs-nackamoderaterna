import type { LucideIcon } from "lucide-react";
import {
  // Bo & bygga
  Home, Building2, Building, Warehouse, HardHat, Hammer, Wrench,
  // Demokrati
  Vote, Landmark, Scale, Gavel, Flag, Megaphone,
  // Ekonomi
  Banknote, Wallet, PiggyBank, TrendingUp, BarChart3, PieChart, Receipt,
  // Fritid & idrott
  Dumbbell, Trophy, Medal, Bike, PersonStanding, Volleyball,
  // Företagande
  Briefcase, Store, Handshake, Rocket, Lightbulb,
  // Jobb
  GraduationCap, ClipboardList, BadgeCheck, UserCheck,
  // Kollektivtrafik
  Bus, Train, Ship, Plane,
  // Kultur
  Palette, Music, BookOpen, Theater, Camera, Film,
  // Miljö & klimat
  Leaf, Recycle, Sun, CloudSun, Wind, Thermometer, Droplets,
  // Natur
  TreePine, Trees, Mountain, Waves, Flower2, Bird,
  // Omsorg
  HeartHandshake, Heart, Baby, HandHeart, Smile,
  // Skola
  School, BookMarked, PencilLine, Apple,
  // Trafik & framkomlighet
  Car, TrafficCone, CircleParking, Route, Footprints, Accessibility,
  // Trygghet
  Shield, ShieldCheck, LockKeyhole, Siren, Eye,
  // Vård
  Stethoscope, Hospital, HeartPulse, Pill, Cross,
  // Välfärd
  Users, Globe, CircleDot, Target,
  // Äldre
  Armchair, Clock, Glasses,
  // Gemensamma / UI
  User, Settings, Mail, Phone, MapPin, Calendar, FileText, Info, CircleHelp, AlertTriangle, CheckCircle, XCircle, Star, Award, Zap, ExternalLink, ChevronRight, Search, Download, Upload, Link, Wifi,
} from "lucide-react";

/**
 * The icons editors can pick in the Studio (sanity/schemas/components/LucideIconInput.tsx)
 * and the site can render (src/lib/utils/iconUtils.ts). Keyed by the PascalCase name
 * stored in Sanity. To offer a new icon, add it here only.
 */
export const cmsIcons: Record<string, LucideIcon> = {
  // Bo & bygga
  Home, Building2, Building, Warehouse, HardHat, Hammer, Wrench,
  // Demokrati
  Vote, Landmark, Scale, Gavel, Flag, Megaphone,
  // Ekonomi
  Banknote, Wallet, PiggyBank, TrendingUp, BarChart3, PieChart, Receipt,
  // Fritid & idrott
  Dumbbell, Trophy, Medal, Bike, PersonStanding, Volleyball,
  // Företagande
  Briefcase, Store, Handshake, Rocket, Lightbulb,
  // Jobb
  GraduationCap, ClipboardList, BadgeCheck, UserCheck,
  // Kollektivtrafik
  Bus, Train, Ship, Plane,
  // Kultur
  Palette, Music, BookOpen, Theater, Camera, Film,
  // Miljö & klimat
  Leaf, Recycle, Sun, CloudSun, Wind, Thermometer, Droplets,
  // Natur
  TreePine, Trees, Mountain, Waves, Flower2, Bird,
  // Omsorg
  HeartHandshake, Heart, Baby, HandHeart, Smile,
  // Skola
  School, BookMarked, PencilLine, Apple,
  // Trafik & framkomlighet
  Car, TrafficCone, CircleParking, Route, Footprints, Accessibility,
  // Trygghet
  Shield, ShieldCheck, LockKeyhole, Siren, Eye,
  // Vård
  Stethoscope, Hospital, HeartPulse, Pill, Cross,
  // Välfärd
  Users, Globe, CircleDot, Target,
  // Äldre
  Armchair, Clock, Glasses,
  // Gemensamma / UI
  User, Settings, Mail, Phone, MapPin, Calendar, FileText, Info, CircleHelp, AlertTriangle, CheckCircle, XCircle, Star, Award, Zap, ExternalLink, ChevronRight, Search, Download, Upload, Link, Wifi,
};

export const cmsIconNames = Object.keys(cmsIcons);
