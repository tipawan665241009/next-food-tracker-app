"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function App() {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [image_file, setImageFile] = useState<File | null>(null);
  const [old_image_file, setOldImageFile] = useState<string>("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const { id } = useParams();
  const router = useRouter();
  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("user_tb")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        alert("พบปัญหาในการดึงข้อมูลผู้ใช้");
        return;
      }

      if (data) {
        setFullName(data.fullname);
        setEmail(data.email);
        setPassword(data.password);
        setGender(data.gender);
        setPreviewImage(data.user_image_url);
        setOldImageFile(data.user_image_url);
      }
    };
    fetchData();
  }, [id]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
      setImageFile(file);
    } else {
      setPreviewImage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let image_url = old_image_file;

    if (image_file) {
      if (old_image_file) {
        const oldImageName = old_image_file.split("/").pop();
        if (oldImageName) {
          await supabase.storage.from("user_bk").remove([oldImageName]);
        }
      }

      const fileExt = image_file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("user_bk")
        .upload(fileName, image_file);

      if (uploadError) {
        alert("อัปโหลดรูปภาพไม่สำเร็จ");
        return;
      }

      const { data: urlData } = supabase.storage
        .from("user_bk")
        .getPublicUrl(fileName);
      image_url = urlData.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("user_tb")
      .update({
        fullname: fullName,
        email,
        password,
        gender,
        user_image_url: image_url,
      })
      .eq("id", id);

    if (updateError) {
      alert("อัปเดตข้อมูลไม่สำเร็จ");
    } else {
      alert("บันทึกข้อมูลเรียบร้อยแล้ว");
      setOldImageFile(image_url);
      setImageFile(null);
      router.push("/dashboard/" + id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-green-100 font-sans p-4">
      <div className="text-center p-8 bg-white rounded-xl shadow-lg w-full max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          เปลี่ยนข้อมูลโปรไฟล์
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="text-center">
            <p className="mb-2 text-sm font-medium text-gray-700">รูปโปรไฟล์</p>
            <div className="relative mx-auto mb-4 h-32 w-32 overflow-hidden rounded-full border-2 border-green-500 shadow-md">
              {previewImage && (
                <Image
                  src={previewImage}
                  alt="รูปโปรไฟล์"
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <label
              htmlFor="profileImage"
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-green-500 bg-green-50 px-4 py-2 font-semibold text-green-700 transition-colors hover:bg-green-100"
            >
              เลือกรูปภาพใหม่
            </label>
            <input
              id="profileImage"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="sr-only"
            />
          </div>

          <div className="flex flex-col items-start">
            <label
              htmlFor="fullname"
              className="text-sm font-semibold text-gray-700 mb-1"
            >
              ชื่อ-นามสกุล
            </label>
            <input
              id="fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex flex-col items-start">
            <label
              htmlFor="email"
              className="text-sm font-semibold text-gray-700 mb-1"
            >
              อีเมล
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex flex-col items-start">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-gray-700 mb-1"
            >
              รหัสผ่าน
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex flex-col items-start">
            <span className="block text-sm font-medium text-gray-700 mb-2">
              เพศ
            </span>
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={gender === "male"}
                  onChange={() => setGender("male")}
                  className="h-4 w-4 text-green-600 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">ชาย</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={gender === "female"}
                  onChange={() => setGender("female")}
                  className="h-4 w-4 text-green-600 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">หญิง</span>
              </label>
            </div>
          </div>

          <div className="flex justify-center space-x-4 mt-6">
            <button
              type="submit"
              className="flex-1 px-6 py-3 font-semibold text-lg text-white bg-green-600 rounded-full hover:bg-green-700 transition duration-300 transform hover:scale-105 shadow-md"
            >
              บันทึกข้อมูล
            </button>
            <Link href={"/dashboard/" + id}>
              <button
                type="button"
                className="flex-1 px-6 py-3 font-semibold text-lg text-green-600 bg-white border-2 border-green-600 rounded-full hover:bg-green-50 transition duration-300 transform hover:scale-105 shadow-md"
              >
                ย้อนกลับ
              </button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
