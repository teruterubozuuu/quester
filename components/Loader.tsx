"use client";
import { AnimatedPxlKitIcon } from "@pxlkit/core";
import { LoadingCircle } from "@pxlkit/feedback";

export default function Loader() {
  return (
    <div className='flex justify-center items-center h-svh'>
       <AnimatedPxlKitIcon icon={LoadingCircle}/> {" " }<p> Loading...</p>
    </div>
  )
}
