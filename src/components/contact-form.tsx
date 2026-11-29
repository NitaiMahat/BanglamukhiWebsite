"use client";
import { InquiryForm } from "./inquiry-form";
export function ContactForm({product=""}:{product?:string}){return <InquiryForm kind={product?"single":"general"} requirements={product?`Please confirm price and availability: ${product}`:""}/>;}
