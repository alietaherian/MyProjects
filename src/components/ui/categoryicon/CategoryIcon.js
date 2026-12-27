import {
    TbCoffee,
    TbMug,
    TbPlant2,
    TbCapsule,
    TbClock,
    TbMilk,
    TbLayoutGrid,
    TbCup,
} from "react-icons/tb";

const iconMap = {
    coffee: TbCoffee,
    espresso: TbMug,
    french: TbPlant2,
    capsule: TbCapsule,
    instant: TbClock,
    cappuccino: TbMilk,
    turkish: TbCup,
    default: TbLayoutGrid,
};

export default function CategoryIcon({ icon, size = "1.2rem" }) {
    const IconComponent = iconMap[icon] || iconMap.default;
    return <IconComponent size={size} />;
}