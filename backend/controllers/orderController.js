import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const frontend_url = "http://localhost:5173";
const placeOrder = async (req, res) => {
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
        const line_items = req.body.items.map((item)=>{
            return {
                price_data:{
                    currency:"usd",
                    product_data:{
                        name:item.name
                    },
                    unit_amount:item.price*100
                },
                quantity:item.quantity
            }
        })   
        line_items.push({
            price_data:{
                currency:"usd",
                product_data:{
                    name:"Delivery Charge"
                },
                unit_amount:2*100
            },
            quantity:1
        })   
        const session = await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:'payment',
            success_url:`${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url:`${frontend_url}/verify?success=false&orderId=${newOrder._id}`
        })
        res.json({ success: true, session_url:session.url });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Failed to Place Order" });
    }
};
const verifyOrder= async (req, res) => {
    const {orderId, success} = req.body;
    try {
        if(success=="true"){
            await orderModel.findByIdAndUpdate(orderId, {status:"Success"});
            res.json({success:true, message:"Order Verified"});
        }else{
            await orderModel.findByIdAndUpdate(orderId, {status:"Failed"});
            res.json({success:false, message:"Order Not Verified"});
        }
    } catch (error) {
        console.log(error);
        res.json({success:false, message:"Failed to Verify Order"});
    }
}
const userOrder= async(req,res)=>{
    try {
        const orders = await orderModel.find({userId:req.body.userId});
        res.json({success:true, data:orders});
    } catch (error) {
        console.log(error);
        res.json({success:false, message:"Failed to Fetch Orders"});
    }
}
const listOrders=async(req,res)=>{
    try {
        const orders= await orderModel.find({});
        res.json({success:true, data:orders});
    } catch (error) {
        console.log(error);
        res.json({success:false, message:"Failed to Fetch Orders"});
    }
}
const updateStatus = async (req, res) => {
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId, { status: req.body.status });
        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
}

export { placeOrder, verifyOrder, userOrder, listOrders, updateStatus };