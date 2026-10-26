import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { LuTableOfContents } from "react-icons/lu";
import { IoCaretDownOutline } from "react-icons/io5";
import { imgBanner, imgGlobal, imgLang } from "../assets/images";
import useSWR from "swr";
import { getMegaMenu } from "../api/Home";
import { durationsDays } from "../constant";
import * as Flags from "country-flag-icons/react/3x2";
import ContactModalFrm from "./ContactModalFrm";
import { useDebounce } from "../contexts/useDebounce";
import { globalSearch } from "../api/GlobalSearch";
import { CgSearch } from "react-icons/cg";
import CloseIcon from "@mui/icons-material/Close";
import ModalSearchGloabalResult from "./ModalSearchGlobalResult";

const Navbar = ({ home }) => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { changeLang, lang } = useAuth();
    const [openDetail, setOpenDetail] = useState({
        open: false,
        pop: 0,
    });

    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 1000);

    const searchRef = useRef(null);

    const [searchOpen, setSearchOpen] = useState(false);
    const [openMobileSearch, setOpenMobileSearch] = useState(false);

    const [openContactModal, setOpenContactModal] = useState(false);

    const [openNavMobile, setOpenNavMobile] = useState(false);
    const [navChild, setNavChild] = useState([]);

    const [navChildVNTour, setNavChildVNTour] = useState([]);
    const [navChildTravelInfor, setNavChildTravelInfor] = useState([]);

    const { data: megaMenu } = useSWR([`/layout/mega-menu`, { lang: lang }], ([_, params]) => getMegaMenu(params));

    const { data: dataSearchGlobal, isLoading: searchLoading } = useSWR(
        debouncedSearch.trim() ? ["/blogs/globalSearch", debouncedSearch, lang, true] : null,
        ([_, keyword, lang, limit]) =>
            globalSearch({
                keyword,
                lang,
                blogPage: 0,
                tourPage: 0,
                limit: 2,
            }),
    );

    useEffect(() => {
        if (debouncedSearch.trim()) {
            setSearchOpen(true);
        } else {
            setSearchOpen(false);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setSearchOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleSearchNavigate = (type, slug) => {
        setSearchOpen(false);
        setSearch("");

        if (type === "blog") {
            navigate(`/blog/detail/${slug}`);
        }

        if (type === "tour") {
            navigate(`/tours/detail/${slug}`);
        }
    };

    const handleSeeAllSearch = () => {
        setSearchOpen(false);
        setSearch("");
        navigate(`/globalSearch/${debouncedSearch}`);
    };

    return (
        <>
            <div
                className={`bg-[#F5F0E6] ${
                    home ? "absolute text-[#243B32]" : "sticky top-0 text-[#243B32]"
                } top-0 left-0 z-[800] py-[0.5rem] md:px-[2rem] w-full text-[1rem] ${
                    lang === "en" ? "xl:text-[1.15rem]" : "text-[1rem]"
                }  font-roboto font-bold`}>
                {/*Search and  I18 language */}
                <div className="hidden lg:flex items-center justify-end px-[2rem] text-[#243B32]">
                    <div className="relative w-[16rem] mr-[1rem]">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onFocus={() => {
                                if (debouncedSearch.trim()) {
                                    setSearchOpen(true);
                                }
                            }}
                            placeholder={t("search")}
                            className={`w-full h-[2.5rem] pl-[2.5rem] pr-[1rem] rounded-full outline-none text-sm transition-all duration-300
                                bg-[#243b32] text-white placeholder:text-white/60 border border-white/20
                                backdrop-blur-xl
                                focus:border-white/50
                                focus:ring-2
                                focus:ring-white/20
                                shadow-lg
                        `}
                        />

                        {/* Search icon */}
                        <CgSearch
                            className={`absolute left-[0.9rem] top-1/2 -translate-y-1/2 w-[1.1rem] h-[1.1rem] pointer-events-none text-white`}
                        />

                        {/* Loading */}
                        {searchLoading && (
                            <div className="absolute right-[0.9rem] top-1/2 -translate-y-1/2">
                                <div
                                    className={`w-[1rem] h-[1rem] rounded-full border-2 border-t-transparent animate-spin ${home ? "border-white/70" : "border-black/50"}`}
                                />
                            </div>
                        )}

                        {/* Clear */}
                        {!searchLoading && search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSearchOpen(false);
                                }}
                                className={`absolute right-[0.7rem] top-1/2 -translate-y-1/2 flex items-center justify-center w-[1.5rem] h-[1.5rem] rounded-full transition-all cursor-pointer 
                                    ${
                                        home
                                            ? "text-white/60 hover:bg-white/10 hover:text-white"
                                            : "text-black/40 hover:bg-black/10 hover:text-black"
                                    }`}>
                                <CloseIcon sx={{ fontSize: "1rem" }} />
                            </button>
                        )}
                        {searchOpen && (
                            <ModalSearchGloabalResult
                                blogs={dataSearchGlobal?.blogs?.content || []}
                                tours={dataSearchGlobal?.tours?.content || []}
                                loading={searchLoading}
                                onSelect={handleSearchNavigate}
                                onSeeAll={handleSeeAllSearch}
                                t={t}
                            />
                        )}
                    </div>
                    <div
                        className={`flex items-center gap-1.5 p-1 px-3 rounded-full bg-[#243b32] backdrop-blur-xl border border-white/20 shadow-lg`}>
                        <Flags.US title="English" className="w-6 h-4 object-cover rounded-sm" />

                        {/* EN */}
                        <button
                            onClick={() => {
                                i18n.changeLanguage("en");
                                changeLang("en");
                            }}
                            className={`relative font-semibold rounded-full transition-all duration-300
                        px-2 py-1.5 text-xs cursor-pointer
                        ${i18n.language === "en" ? "bg-white text-black shadow-md scale-[1.03]" : "text-white/80 hover:text-white hover:bg-white/10"}`}>
                            EN
                        </button>

                        {/* FR */}
                        <button
                            onClick={() => {
                                i18n.changeLanguage("fr");
                                changeLang("fr");
                            }}
                            className={`relative font-semibold rounded-full transition-all duration-300 px-2 py-1.5 text-xs cursor-pointer
                            ${i18n.language === "fr" ? "bg-white text-black shadow-md scale-[1.03]" : "text-white/80 hover:text-white hover:bg-white/10"}`}>
                            FR
                        </button>

                        {/* France flag */}
                        <Flags.FR title="France" className="w-6 h-4 object-cover rounded-sm" />
                    </div>
                </div>
                {/* Nav */}
                <div className="flex justify-between items-center px-[1rem] md:px-0">
                    <div
                        className="flex-1 lg:flex-[0.4] flex gap-2 items-center cursor-pointer"
                        onClick={() => navigate("/")}>
                        <img
                            src={imgGlobal.logo}
                            className="w-[3rem] h-[3rem] lg:w-[5rem] lg:h-[5rem] object-cover"
                            alt="logo"
                        />
                        <div className="text-[#243b32] font-comor">
                            <div className={`mt-[-2px] font-bold tracking-[0.18em] text-[1.2rem] lg:text-[1.5rem]`}>
                                RÊVES
                            </div>
                            <div
                                className={`mt-[-10px] font-bold tracking-[0.18em] text-[1.2rem] lg:text-[1.5rem] text-[#243b32]`}>
                                INDOCHINE
                            </div>
                            <div className="hidden lg:flex items-center text-[#b89352] tracking-wider uppercase text-[0.4rem] lg:text-[0.6rem]">
                                <div>{t("desc_logo")}</div>
                            </div>
                        </div>
                    </div>
                    <div className="hidden lg:flex relative flex-1 items-center justify-end text-[1rem]">
                        <div
                            className={`px-4 py-2 cursor-pointer text-[#243b32] hover:text-[#ef8d21] uppercase [background-image:linear-gradient(#b89352,#b89352)]
                                [background-size:2px_60%]
                                [background-position:right_center]
                                [background-repeat:no-repeat]`}
                            onMouseEnter={() => setOpenDetail({ open: true, pop: 1 })}
                            onMouseLeave={() => setOpenDetail({ open: false, pop: 0 })}>
                            {t("navbar.vietnam_tour")}
                            <AnimatePresence>
                                {openDetail?.open && openDetail?.pop === 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute left-0 top-full mt-2 w-[80%] bg-white text-black rounded shadow-lg shadow-[#5c626361]
                                    opacity-0
                                    transform transition-all text-[0.85rem] cursor-default normal-case">
                                        <div className="grid grid-cols-3 gap-x-[10px] gap-y-[6px] p-[0.8rem] bg-[#f8fcf3] overflow-clip">
                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    onClick={() => navigate(`/tours?duration`)}>
                                                    {t("navbar.by_duration")}
                                                </div>
                                                {durationsDays?.map((dura) => (
                                                    <div
                                                        className="w-[90%] px-[0.4rem] py-[0.8rem] transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() => navigate(`/tours?duration=${dura?.value}`)}>
                                                        {t(dura?.title)}
                                                    </div>
                                                ))}

                                                <img
                                                    srcSet={`${imgBanner.cungvulam}?w=164&h=164&fit=crop&auto=format&dpr=2 2x`}
                                                    src={`${imgBanner.cungvulam}?w=164&h=164&fit=crop&auto=format`}
                                                    style={{
                                                        marginTop: 10,
                                                        width: "80%",
                                                        height: 164,
                                                        objectFit: "cover",
                                                    }}
                                                    alt={imgBanner.cungvulam}
                                                    loading="lazy"
                                                />
                                            </div>
                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    onClick={() => navigate(`/tours?styleSlug`)}>
                                                    {t("navbar.by_travel_style")}
                                                </div>
                                                {megaMenu?.vietnamTour?.styles?.map((style) => (
                                                    <div
                                                        className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() => navigate(style?.url)}>
                                                        {style?.label}
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    onClick={() => navigate(`/tours/collectionSlug`)}>
                                                    {t("navbar.combine_tour")}
                                                </div>
                                                {megaMenu?.vietnamTour?.combined?.map((cb) => (
                                                    <div
                                                        className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() => navigate(cb?.url)}>
                                                        {cb?.label}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* TRAVEL INFORMATION */}
                        <div
                            className={`px-4 py-2 cursor-pointer text-[#243b32] hover:text-[#ef8d21] uppercase [background-image:linear-gradient(#b89352,#b89352)]
                                [background-size:2px_60%]
                                [background-position:right_center]
                                [background-repeat:no-repeat]`}
                            onMouseEnter={() => setOpenDetail({ open: true, pop: 2 })}
                            onMouseLeave={() => setOpenDetail({ open: false, pop: 0 })}>
                            {t("navbar.travel_infor")}
                            <AnimatePresence>
                                {openDetail?.open && openDetail?.pop === 2 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute left-0 top-full mt-2 w-[80%] bg-white text-black rounded shadow-lg shadow-[#5c626361]
                                    opacity-0
                                    transform transition-all text-[0.85rem] cursor-default normal-case">
                                        <div className="grid grid-cols-3 p-[0.8rem] bg-[#f8fcf3] overflow-clip">
                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    // onClick={() => navigate(`/tours?region=NORTH`)}
                                                >
                                                    {t("navbar.northen_vn")}
                                                </div>
                                                {megaMenu?.travelInformation?.north?.map((no) => (
                                                    <div
                                                        className="w-[90%] px-[1rem] py-[0.8rem] transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() =>
                                                            navigate(`/destination/${no?.slug}`, {
                                                                state: { content: no?.content },
                                                            })
                                                        }>
                                                        {no?.label}
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    // onClick={() => navigate(`/tours?region=CENTRAL`)}
                                                >
                                                    {t("navbar.central_vn")}
                                                </div>
                                                <img
                                                    srcSet={`${imgBanner.hue}?w=164&h=164&fit=crop&auto=format&dpr=2 2x`}
                                                    src={`${imgBanner.hue}?w=164&h=150&fit=crop&auto=format`}
                                                    className="hidden lg:block mt-[0.5rem] w-[80%] max-h-[120px] object-cover rounded-[0.3rem]"
                                                    alt={imgBanner.hue}
                                                    loading="lazy"
                                                />
                                                {megaMenu?.travelInformation?.central?.map((cen) => (
                                                    <div
                                                        className="w-[90%] px-[1rem] py-[0.8rem] transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() =>
                                                            navigate(`/destination/${cen?.slug}`, {
                                                                state: { content: cen?.content },
                                                            })
                                                        }>
                                                        {cen?.label}
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="">
                                                <div
                                                    className="w-[90%] px-[0.4rem] py-[0.8rem] flex items-center gap-2 text-[#ef8d21] text-[1rem] uppercase font-semibold rounded-[6px] cursor-pointer"
                                                    // onClick={() => navigate(`/tours/region=SOUTH`)}
                                                >
                                                    {t("navbar.south_vn")}
                                                </div>
                                                {megaMenu?.travelInformation?.south?.map((s) => (
                                                    <div
                                                        className="w-[90%] px-[1rem] py-[0.8rem] transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                        onClick={() =>
                                                            navigate(`/destination/${s?.slug}`, {
                                                                state: { content: s?.content },
                                                            })
                                                        }>
                                                        {s?.label}
                                                    </div>
                                                ))}
                                                <img
                                                    srcSet={`${imgBanner.hoian}?w=164&h=164&fit=crop&auto=format&dpr=2 2x`}
                                                    src={`${imgBanner.hoian}?w=164&h=150&fit=crop&auto=format`}
                                                    className="mt-[0.5rem] w-[80%] max-h-[150px] object-cover rounded-[0.3rem]"
                                                    alt={imgBanner.hoian}
                                                    loading="lazy"
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* About US */}
                        <div
                             className={`px-4 py-2 cursor-pointer text-[#243b32] hover:text-[#ef8d21] uppercase [background-image:linear-gradient(#b89352,#b89352)]
                                [background-size:2px_60%]
                                [background-position:right_center]
                                [background-repeat:no-repeat]`}
                            onClick={() => navigate("/about")}>
                            {t("about_us")}
                        </div>

                        {/* About US */}
                        <div
                             className={`px-4 py-2 cursor-pointer text-[#243b32] hover:text-[#ef8d21] uppercase`}
                            onClick={() => navigate("/blog")}>
                            {t("blog")}
                        </div>

                        {/* Contact  */}
                        <div
                            className="ml-8 px-5 py-2 rounded-full cursor-pointer uppercase font-semibold
                                    bg-white text-[#ef8d21]
                                    border border-[#ef8d21]
                                    shadow-sm shadow-black/10
                                    tracking-widest
                                    transition-all duration-300
                                    hover:bg-[#ef8d21]
                                    hover:text-white
                                    hover:shadow-lg hover:shadow-[#ef8d2140]
                                    hover:scale-[1.03]"
                            onClick={() => setOpenContactModal(true)}>
                            {t("contact_us")}
                        </div>
                    </div>

                    {/* Mobile */}

                    <div className="flex-1 flex justify-end items-center lg:hidden">
                        {/* Search */}
                        <div
                            className="px-[0.75rem] py-[0.5rem] text-[1.5rem] cursor-pointer"
                            onClick={() => {
                                setOpenMobileSearch(true);
                                setOpenNavMobile(false);
                            }}>
                            <CgSearch />
                        </div>

                        {/* Menu */}
                        <div
                            className="px-[1rem] py-[0.5rem] text-[1.5rem]"
                            onClick={() => {
                                setOpenNavMobile(!openNavMobile);
                                setNavChild([]);
                            }}>
                            <LuTableOfContents />
                        </div>
                    </div>
                </div>
                {/* Nav Show Mobile */}
                <AnimatePresence mode="wait">
                    {openNavMobile && (
                        <motion.div
                            className="flex flex-col lg:hidden w-full bg-[#333333] text-[0.85rem] max-h-[80vh]"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}>
                            <div className="pt-[1rem] overflow-y-scroll scroll-super-thin">
                                {/* VIETNAM TOUR MOBILE */}
                                <div
                                    className={`flex items-center px-[1rem] py-[0.75rem] uppercase gap-1 text-[0.85rem] ${
                                        navChild.includes(1) ? "bg-[#fff] text-[#ef8d21]" : "bg-transparent text-[#fff]"
                                    }`}
                                    onClick={() => {
                                        setNavChild((prev) =>
                                            prev.includes(1) ? prev.filter((item) => item !== 1) : [...prev, 1],
                                        );
                                    }}>
                                    {t("navbar.vietnam_tour")}
                                    <motion.div
                                        animate={{ rotate: navChild.includes(1) ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}>
                                        <IoCaretDownOutline />
                                    </motion.div>
                                </div>
                                {navChild.includes(1) && (
                                    <div className="transition-all duration-300 text-[0.85rem]">
                                        <div
                                            className={`flex items-center px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildVNTour.includes(1)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildVNTour((prev) =>
                                                    prev.includes(1) ? prev.filter((item) => item !== 1) : [...prev, 1],
                                                )
                                            }>
                                            {t("navbar.by_duration")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>

                                        {/* Child Duration  */}
                                        {navChildVNTour.includes(1) &&
                                            durationsDays?.map((dura) => (
                                                <div
                                                    className="w-[90%] px-[4rem] py-[0.5rem] text-[#fff] transition hover:text-[#ef8d21] hover:scale-105 hover:bg-[#d1edf0] rounded-[6px] cursor-pointer"
                                                    onClick={() => {
                                                        navigate(`/tours?duration=${dura?.value}`);
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {t(dura?.title)}
                                                </div>
                                            ))}

                                        <div
                                            className={`flex items-center px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildVNTour.includes(2)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildVNTour((prev) =>
                                                    prev.includes(2) ? prev.filter((item) => item !== 2) : [...prev, 2],
                                                )
                                            }>
                                            {t("navbar.by_travel_style")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>
                                        {navChildVNTour.includes(2) &&
                                            megaMenu?.vietnamTour?.styles?.map((style) => (
                                                <div
                                                    className={`flex items-center text-[#fff] px-[4rem] py-[0.5rem] gap-1`}
                                                    onClick={() => {
                                                        navigate(style?.url);
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {style?.label}
                                                </div>
                                            ))}
                                        <div
                                            className={`flex items-center px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildVNTour.includes(3)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildVNTour((prev) =>
                                                    prev.includes(3) ? prev.filter((item) => item !== 3) : [...prev, 3],
                                                )
                                            }>
                                            {t("navbar.combine_tour")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>
                                        {navChildVNTour.includes(3) &&
                                            megaMenu?.vietnamTour?.combined?.map((cb) => (
                                                <div
                                                    className={`flex items-center text-[#fff] px-[4rem] py-[0.5rem] gap-1`}
                                                    onClick={() => {
                                                        navigate(cb?.url);
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {cb?.label}
                                                </div>
                                            ))}
                                    </div>
                                )}
                                {/* TRAVEL INFOR MOBILE */}
                                <div
                                    className={`flex items-center px-[1rem] py-[0.75rem] uppercase gap-1 text-[0.85rem] ${
                                        navChild.includes(2) ? "bg-[#fff] text-[#ef8d21]" : "bg-transparent text-[#fff]"
                                    }`}
                                    onClick={() => {
                                        setNavChild((prev) =>
                                            prev.includes(2) ? prev.filter((item) => item !== 2) : [...prev, 2],
                                        );
                                    }}>
                                    {t("navbar.travel_infor")}
                                    <motion.div
                                        animate={{ rotate: navChild.includes(2) ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}>
                                        <IoCaretDownOutline />
                                    </motion.div>
                                </div>

                                {navChild.includes(2) && (
                                    <div className="transition-all duration-300 text-[0.85rem]">
                                        <div
                                            className={`flex items-center  px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildTravelInfor.includes(1)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildTravelInfor((prev) =>
                                                    prev.includes(1) ? prev.filter((item) => item !== 1) : [...prev, 1],
                                                )
                                            }>
                                            {t("navbar.northen_vn")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>
                                        {navChildTravelInfor.includes(1) &&
                                            megaMenu?.travelInformation?.north?.map((no) => (
                                                <div
                                                    className={`flex items-center text-[#fff] px-[4rem] py-[0.5rem] gap-1`}
                                                    onClick={() => {
                                                        navigate(`/destination/${no?.slug}`, {
                                                            state: { content: no?.content },
                                                        });
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {no?.label}
                                                </div>
                                            ))}

                                        {/* Central Mobile */}
                                        <div
                                            className={`flex items-center px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildTravelInfor.includes(2)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildTravelInfor((prev) =>
                                                    prev.includes(2) ? prev.filter((item) => item !== 2) : [...prev, 2],
                                                )
                                            }>
                                            {t("navbar.central_vn")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>
                                        {navChildTravelInfor.includes(2) &&
                                            megaMenu?.travelInformation?.central?.map((cen) => (
                                                <div
                                                    className={`flex items-center text-[#fff] px-[4rem] py-[0.5rem] gap-1`}
                                                    onClick={() => {
                                                        navigate(`/destination/${cen?.slug}`, {
                                                            state: { content: cen?.content },
                                                        });
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {cen?.label}
                                                </div>
                                            ))}
                                        <div
                                            className={`flex items-center px-[1.75rem] py-[0.5rem] gap-1 ${
                                                navChildTravelInfor.includes(3)
                                                    ? "bg-[#fff] text-[#ef8d21]"
                                                    : "bg-transparent text-[#fff]"
                                            }`}
                                            onClick={() =>
                                                setNavChildTravelInfor((prev) =>
                                                    prev.includes(3) ? prev.filter((item) => item !== 3) : [...prev, 3],
                                                )
                                            }>
                                            {t("navbar.south_vn")}
                                            <div>
                                                <IoCaretDownOutline />
                                            </div>
                                        </div>
                                        {navChildTravelInfor.includes(3) &&
                                            megaMenu?.travelInformation?.south?.map((sou) => (
                                                <div
                                                    className={`flex items-center text-[#fff] px-[4rem] py-[0.5rem] gap-1`}
                                                    onClick={() => {
                                                        navigate(`/destination/${sou?.slug}`, {
                                                            state: { content: sou?.content },
                                                        });
                                                        setOpenNavMobile(false);
                                                    }}>
                                                    {sou?.label}
                                                </div>
                                            ))}
                                    </div>
                                )}

                                <div
                                    className={`flex items-center px-[1rem] py-[0.75rem] uppercase gap-1 text-[0.85rem] text-white`}
                                    onClick={() => {
                                        navigate("/about");
                                        setOpenNavMobile(false);
                                    }}>
                                    {t("about_us")}
                                </div>

                                <div
                                    className={`flex items-center px-[1rem] py-[0.75rem] uppercase gap-1 text-[0.85rem] text-white`}
                                    onClick={() => {
                                        setOpenNavMobile(false);
                                        navigate("/blog");
                                    }}>
                                    {t("blog")}
                                </div>
                            </div>
                            <div className="mt-auto pb-[0.2rem]">
                                <div
                                    className={`flex justify-center items-center border-t-[1px] px-[1rem] py-[0.75rem] bg-[#289193] uppercase gap-1 text-[1rem]`}
                                    onClick={() => {
                                        setOpenNavMobile(false);
                                        setOpenContactModal(true);
                                    }}>
                                    {t("contact_us")}
                                </div>
                                <div
                                    className={`flex justify-center items-center border-y-[1px] px-[1rem] py-[0.75rem] uppercase gap-1 text-[1rem]`}>
                                    <div>
                                        <img
                                            src={imgLang.eng}
                                            alt="engLang"
                                            className="w-[2rem]"
                                            onClick={() => {
                                                i18n.changeLanguage("en");
                                                changeLang("en");
                                            }}
                                        />
                                    </div>
                                    <div className="ml-[3rem]">
                                        <img
                                            src={imgLang.france}
                                            alt="frLang"
                                            className="w-[2rem]"
                                            onClick={() => {
                                                i18n.changeLanguage("fr");
                                                changeLang("fr");
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* SearchMobile */}
                <AnimatePresence>
                    {openMobileSearch && (
                        <motion.div
                            className="fixed inset-0 z-[99999] bg-white flex flex-col"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}>
                            {/* Search Header */}
                            <div className="flex items-center gap-[0.5rem] px-[1rem] py-[1rem] border-b border-black/10">
                                {/* Input */}
                                <div className="relative flex-1">
                                    <CgSearch className="absolute left-[0.75rem] top-1/2 -translate-y-1/2 text-black/40" />

                                    <input
                                        autoFocus
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder={t("search")}
                                        className="w-full h-[2.75rem] pl-[2.75rem] pr-[1rem] rounded-full bg-[#f5f5f5] text-black outline-none border border-black/10 focus:border-black/30"
                                    />
                                </div>

                                {/* Close */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpenMobileSearch(false);
                                        setSearch("");
                                    }}
                                    className=" w-[2.75rem] h-[2.75rem] flex items-center justify-center rounded-full text-black text-[1.5rem] hover:bg-black/5">
                                    <CloseIcon />
                                </button>
                            </div>

                            {/* Search Results */}
                            <div className="flex-1 overflow-y-auto">
                                {search.trim() && (
                                    <ModalSearchGloabalResult
                                        blogs={dataSearchGlobal?.blogs?.content || []}
                                        tours={dataSearchGlobal?.tours?.content || []}
                                        loading={searchLoading}
                                        onSelect={handleSearchNavigate}
                                        onSeeAll={handleSeeAllSearch}
                                        t={t}
                                        mobile
                                    />
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Modal */}
                <ContactModalFrm t={t} open={openContactModal} onClose={() => setOpenContactModal(false)} />
            </div>
        </>
    );
};

export default Navbar;
