#include <stdint.h>
//file.h file.c main.c --- file.h - tells anothere files that function addNumber exists and input is 2 ints and output is int --- file.c contains this functions and main.c using this func example: addNumber(5,7) !! file.c and main.c must have #include "file.h"

//ring buffer is using to exchange data in static array witohut using dynamic array (alloc)

//c-> going into c addres and taking or changing head file --- use . when u have variable of struct and -> when u have pointer on struct

typedef struct {
    uint8_t * const buffer; //is a pointer to byte array of constant elements, that is the value being pointed to can’t be changed but the pointer itself can. use for safety measure
    int head;
    int tail;
    const int maxlen;
} circ_buff_t; //name

int circ_buff_push(circ_buff_t *c, uint8_t data); //function that adds element to buffor